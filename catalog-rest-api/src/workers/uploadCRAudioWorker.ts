import { type Job, Worker } from "bullmq";
import type { MimeTypes } from "../types/mimeTypes";
import { mp3Duration } from "../../lib/mp3Duration";
import {
  downloadFileFromFilebase,
  uploadFileToFilebase,
} from "../utils/upload/filebase";
import fs from "node:fs";
import { redisConnectionUpload } from "../config/redis";
import { compressAudioToMp3 } from "../utils/files/compression";
import { removeSavedJobFiles } from "../utils/files/fileUtils";
import { publicPath } from "../utils/files/fileUtils";
import { sha256FromStream } from "../utils/files/hashUtils";
import { uploadMultipleFilesToArweave } from "../utils/upload/arweave";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { UPLOAD_AUDIO_QUEUE_NAME } from "../config/queue";
import { decryptToken } from "../utils/auth/encryption";
import { checkIrysBalanceAndFundInputPrice, getIrys } from "../config/arweave";
import { detectFileType } from "../../lib/detectFileType";

export interface UploadCRAudioJobData {
  userId: string;
  uuid: string;
  audioFilePath?: string;
  fileName: string;
  compressedAudioFilePath?: string;
  contentHash?: string;
  arweaveTxIdLosslessAudio?: string;
  arweaveTxIdCompressedAudio?: string;
  filebaseKey?: string;
  mimeType?: string;
  duration?: number;
  isDev: boolean;
  bearerEncrypted?: {
    encrypted: string;
    iv: string;
    authTag: string;
  };
}

interface ArweaveUploadData {
  audioFilePath: string;
  fileName: string;
  compressedAudioFilePath: string;
  userId: string;
  audioMimeType: MimeTypes;
  compressedAudioMimeType: MimeTypes;
  losslessCid: string | null;
}

async function uploadAudioToFilebaseAndArweave(
  input: ArweaveUploadData,
  job: Job,
  isDev: boolean,
) {
  try {
    job.updateProgress(35);
    uploadLogger(
      "green",
      "observe",
      "info",
      `uploading uncompressed path ${input.audioFilePath}`,
    );

    const irys = await getIrys(isDev);

    checkIrysBalanceAndFundInputPrice(irys, {
      networkName: isDev ? "sepolia" : "mainnet",
      alertDiscord: isDev ? false : true,
    });

    if (input.losslessCid) {
      // we've already uploaded the lossless to filebase via a presigned url from client
      const [compressedAudioArweaveResult] = await uploadMultipleFilesToArweave(
        irys,
        [
          {
            path: input.compressedAudioFilePath,
            params: {
              fileName: input.fileName,
              mimeType: input.compressedAudioMimeType,
            },
          },
        ],
      );

      job.updateProgress(65);

      return {
        losslessAudioFilebaseResult: {
          cid: input.losslessCid,
        },
        compressedAudioArweaveResult,
      };
    }

    const losslessBuffer = await Bun.file(input.audioFilePath).arrayBuffer();
    const fileName = input.fileName + job.id;
    const s3FilePath = `prod/users/${input.userId.toLowerCase()}/lossless/${fileName}`;

    const [[compressedAudioArweaveResult], { cid }] = await Promise.all([
      uploadMultipleFilesToArweave(irys, [
        {
          path: input.compressedAudioFilePath,
          params: {
            fileName: input.fileName,
            mimeType: input.compressedAudioMimeType,
          },
        },
      ]),

      uploadFileToFilebase(
        Buffer.from(losslessBuffer),
        s3FilePath,
        input.audioMimeType,
      ),
    ]);
    const losslessAudioFilebaseResult = {
      cid,
    };
    job.updateProgress(65);

    uploadLogger("green", "observe", "info", `uploaded both audio files`);

    return {
      losslessAudioFilebaseResult,
      compressedAudioArweaveResult,
    };
  } catch (error) {
    console.error(error);
    throw error;
  }
}
const uploadLogger = createScopedClog("[upload-cr-audio]");

const uploadCRAudioProcessor = async (job: Job<UploadCRAudioJobData>) => {
  uploadLogger("green", "observe", "info", `Processing job ${job.id}`);

  const jobData = job.data;
  uploadLogger("green", "observe", "info", "jobData:", jobData);

  decryptToken(jobData.bearerEncrypted);

  job.updateProgress(2);

  let downloadedPath: string | null = null;
  let cid: string | null = null;

  if (jobData.filebaseKey) {
    downloadedPath = `${publicPath}/${jobData.fileName}`;
    let a = new Date().getTime();
    // fetch from file using key
    const res = await downloadFileFromFilebase(
      process.env.FILEBASE_BUCKET as string,
      jobData.filebaseKey,
      downloadedPath,
    );
    let b = new Date().getTime();
    console.log("Download file took %s ms", b - a);
    cid = res.cid;
    // Update jobData.audioFilePath to ensure downloaded file gets cleaned up
    jobData.audioFilePath = jobData.fileName;
    uploadLogger(
      "green",
      "observe",
      "info",
      "fetched cid directly from filebase=",
      cid,
    );
  }

  const audioFilePath =
    downloadedPath || `${publicPath}/${jobData.audioFilePath}`;

  // get contentHash from uncompressed buffer
  // compress audio
  const compressedAudioFileName = `${job.id}-compressedAudioFile.mp3`;
  const compressedAudioFilePath = `${publicPath}/${compressedAudioFileName}`;
  const [contentHash, _] = await Promise.all([
    sha256FromStream(fs.createReadStream(audioFilePath)),
    await compressAudioToMp3(audioFilePath, compressedAudioFilePath),
  ]);

  // update job data
  jobData.contentHash = contentHash;
  jobData.compressedAudioFilePath = compressedAudioFileName;

  // calculate duration from mp3
  const duration = await mp3Duration(compressedAudioFilePath);

  uploadLogger("green", "observe", "info", `duration: ${duration}`);
  jobData.duration = duration;

  job.updateData(jobData);
  job.updateProgress(30);

  const buffer = await Bun.file(audioFilePath).slice(0, 128).arrayBuffer();
  const fileType = await detectFileType(Buffer.from(buffer));
  uploadLogger("green", "observe", "info", "mimeType:", fileType?.mime);
  const mimeType = (fileType?.mime as MimeTypes) ?? "audio/x-wav";

  const uploadResults = await uploadAudioToFilebaseAndArweave(
    {
      audioFilePath: audioFilePath,
      compressedAudioFilePath: compressedAudioFilePath,
      userId: jobData.userId,
      fileName: jobData.fileName,
      audioMimeType: mimeType,
      compressedAudioMimeType: "audio/mpeg" as MimeTypes,
      losslessCid: cid,
    },
    job,
    job.data.isDev,
  );

  uploadLogger("green", "observe", "info", "arweaveResults:", uploadResults);

  jobData.mimeType = mimeType;

  // @todo - update naming and server action to refer to filebase
  jobData.arweaveTxIdLosslessAudio =
    uploadResults.losslessAudioFilebaseResult.cid;

  jobData.arweaveTxIdCompressedAudio =
    uploadResults.compressedAudioArweaveResult.txId;

  job.updateData(jobData);

  // we don't upload to db yet (that gets handled in later job)
  job.updateProgress(99);

  // remove files from disk
  uploadLogger("green", "observe", "info", "removing saved job files");

  await removeSavedJobFiles(
    jobData.audioFilePath
      ? [jobData.audioFilePath, jobData.compressedAudioFilePath]
      : [jobData.compressedAudioFilePath],
  );

  job.updateProgress(100);
  return true;
};

export const uploadCRAudioWorker = new Worker(
  UPLOAD_AUDIO_QUEUE_NAME,
  uploadCRAudioProcessor,
  {
    concurrency: 6,
    connection: redisConnectionUpload,
    lockDuration: 150000, // Set lock duration to 2.5 minutes (to prevent stalls)
  },
);

export const uploadCRAudioWorkerEvents = initJobEvents(
  uploadCRAudioWorker,
  "upload-cr-audio",
);
