import { type Job, Worker } from "bullmq";
import { mp3Duration } from "../../lib/mp3Duration";
import { redisConnectionUpload } from "../config/redis";
import { insertUpload } from "../mutations/insertUpload";
import { compressAudioToMp3, compressImage } from "../utils/files/compression";
import { decryptString, decryptToken } from "../utils/auth/encryption";
import {
  removeSavedJobFiles,
  saveBufferToFile,
} from "../utils/files/fileUtils";
import { publicPath } from "../utils/files/fileUtils";
import { sha256FromBuffer } from "../utils/files/hashUtils";
import { pinTrackFileToIPFSServices } from "../utils/upload/ipfs";
import { clog, createScopedClog } from "../utils/logging";
import { constructSlugAndShortURL } from "../utils/slug/slug";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { UPLOAD_TRACK_QUEUE_NAME } from "../config/queue";

export interface UploadTrackJobData {
  title: string;
  description: string;
  artistFee: number | string;
  royaltyPayoutAddress: string;
  userId: string;
  projectTitle: string;
  projectNotes: string;
  trackNumber?: number | string;
  tags?: string[];
  optOutOfCosigns: boolean;
  audioFilePath: string;
  imageFilePath: string;
  compressedAudioFilePath?: string;
  compressedImageFilePath?: string;
  contentHash?: string;
  ipfsHashLosslessAudio?: string;
  ipfsHashLosslessImage?: string;
  ipfsHashCompressedAudio?: string;
  ipfsHashCompressedImage?: string;
  duration?: number;
  slug?: string;
  short_url?: string;
  bearerEncrypted?: {
    encrypted: string;
    iv: string;
    authTag: string;
  };
  uploadId?: string;
}

interface IPFSPinData {
  audioBuffer: Buffer;
  imageBuffer: Buffer;
  compressedAudioBuffer: Buffer;
  compressedImageBuffer: Buffer;
  userId: string;
  slug: string;
  title: string;
  imageMimeType: string;
  audioMimeType: string;
  compressedAudioMimeType: string;
  compressedImageMimeType: string;
}

const handleIPFSPins = async (input: IPFSPinData, job: Job) => {
  try {
    job.updateProgress(35);
    // pin lossless audio
    const losslessAudioPinResult = await pinTrackFileToIPFSServices(
      input.audioBuffer,
      {
        userId: input.userId,
        slug: input.slug,
        title: input.title,
        uploadType: "audio",
        compressed: false,
      },
    );
    job.updateProgress(40);

    // pin lossless image
    const losslessImagePinResult = await pinTrackFileToIPFSServices(
      input.imageBuffer,
      {
        userId: input.userId,
        slug: input.slug,
        title: input.title,
        uploadType: "image",
        compressed: false,
      },
    );
    job.updateProgress(45);

    // pin compressed audio
    const compressedAudioPinResult = await pinTrackFileToIPFSServices(
      input.compressedAudioBuffer,
      {
        userId: input.userId,
        slug: input.slug,
        title: input.title,
        uploadType: "audio",
        compressed: true,
      },
    );
    job.updateProgress(50);

    // pin compressed image
    const compressedImagePinResult = await pinTrackFileToIPFSServices(
      input.compressedImageBuffer,
      {
        userId: input.userId,
        slug: input.slug,
        title: input.title,
        uploadType: "image",
        compressed: true,
      },
    );
    job.updateProgress(55);

    return {
      losslessAudioPinResult,
      losslessImagePinResult,
      compressedAudioPinResult,
      compressedImagePinResult,
    };
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const uploadLogger = createScopedClog("[upload-track]");

const uploadTrackProcessor = async (job: Job<UploadTrackJobData>) => {
  uploadLogger("green", "observe", "info", `Processing job ${job.id}`);

  const jobData = job.data;
  uploadLogger("green", "observe", "info", "jobData:", jobData);

  // get encrypted bearer token from job data + decrypt
  const decryptedToken = decryptToken(jobData.bearerEncrypted);

  job.updateProgress(1);

  // wait 1 min and update progress every minute
  job.updateProgress(2);
  job.updateProgress(3);

  // get file buffers
  const audioFilePath = `${publicPath}/${jobData.audioFilePath}`;
  const audioFile = Bun.file(audioFilePath);
  const audioFileArrBuff = await audioFile.arrayBuffer();
  const imageFile = Bun.file(`${publicPath}/${jobData.imageFilePath}`);
  const imageFileArrBuff = await imageFile.arrayBuffer();
  job.updateProgress(5);

  const audioFileBuffer = Buffer.from(audioFileArrBuff);
  const imageFileBuffer = Buffer.from(imageFileArrBuff);

  // get contentHash from uncompressed buffer
  const contentHash = sha256FromBuffer(audioFileBuffer);

  const compressedAudioFileName = `${job.id}-compressedAudioFile.mp3`;
  const compressedAudioFilePath = `${publicPath}/${compressedAudioFileName}`;

  await compressAudioToMp3(audioFilePath, compressedAudioFilePath);

  const compressedAudioFileBuffer = Buffer.from(
    await Bun.file(compressedAudioFilePath).arrayBuffer(),
  );

  // compress image file
  const compressedImageFileBufferResult = await compressImage(imageFileBuffer);
  const compressedImageFilePath = `${job.id}-compressedImageFile.${compressedImageFileBufferResult.format}`;
  await saveBufferToFile(
    compressedImageFileBufferResult.buffer,
    compressedImageFilePath,
  );
  job.updateProgress(10);

  // update job data
  jobData.compressedAudioFilePath = compressedAudioFileName;
  jobData.compressedImageFilePath = compressedImageFilePath;
  jobData.contentHash = contentHash;

  // calculate duration from mp3
  const mp3Durationres = await mp3Duration(compressedAudioFilePath);
  uploadLogger("green", "observe", "info", `mp3Durationres: ${mp3Durationres}`);

  jobData.duration = mp3Durationres;

  job.updateData(jobData);
  job.updateProgress(30);

  // construct slug and short_url
  const { slug, short_url } = await constructSlugAndShortURL(
    jobData.title,
    jobData.userId,
  );

  // pin to ipfs
  const pinResults = await handleIPFSPins(
    {
      audioBuffer: audioFileBuffer,
      imageBuffer: imageFileBuffer,
      compressedAudioBuffer: compressedAudioFileBuffer,
      compressedImageBuffer: compressedImageFileBufferResult.buffer,
      userId: jobData.userId,
      slug,
      title: jobData.title,
      imageMimeType: imageFile.type,
      audioMimeType: audioFile.type,
      compressedAudioMimeType: "audio/mpeg",
      compressedImageMimeType: `image/${compressedImageFileBufferResult.format}`,
    },
    job,
  );

  uploadLogger("green", "observe", "info", "pinResults:", pinResults);

  jobData.ipfsHashLosslessAudio =
    pinResults.losslessAudioPinResult.filebaseResponse.cid;
  jobData.ipfsHashLosslessImage =
    pinResults.losslessImagePinResult.filebaseResponse.cid;
  jobData.ipfsHashCompressedAudio =
    pinResults.compressedAudioPinResult.filebaseResponse.cid;
  jobData.ipfsHashCompressedImage =
    pinResults.compressedImagePinResult.filebaseResponse.cid;
  jobData.slug = slug;
  jobData.short_url = short_url;

  job.updateData(jobData);
  job.updateProgress(69);

  // save to db

  uploadLogger("green", "yeah", "info", "inserting upload into db...");
  job.updateProgress(75);
  const dbRes = await insertUpload(
    {
      artist_fee: jobData.artistFee as number,
      mime_type: audioFile.type,
      content_hash: jobData.contentHash,
      description: jobData.description,
      duration: jobData.duration,
      artwork_mime_type: imageFile.type,
      ipfs_hash_artwork: jobData.ipfsHashLosslessImage,
      ipfs_hash_audio: jobData.ipfsHashLosslessAudio,
      ipfs_hash_lossy_artwork: jobData.ipfsHashCompressedImage,
      ipfs_hash_lossy_audio: jobData.ipfsHashCompressedAudio,
      opt_out_of_cosigns: jobData.optOutOfCosigns,
      project_notes: jobData.projectNotes,
      project_title: jobData.projectTitle,
      royalty_payout_address: jobData.royaltyPayoutAddress,
      short_url: jobData.short_url,
      slug: jobData.slug,
      tags: jobData.tags,
      title: jobData.title,
      track_number: jobData.trackNumber
        ? Number(jobData.trackNumber)
        : undefined,
      artist_id: jobData.userId,
    },
    decryptedToken,
  );
  job.updateProgress(86);

  // biome-ignore lint/complexity/useOptionalChain: no
  if (dbRes && dbRes.id) {
    jobData.uploadId = dbRes.id;
    job.updateData(jobData);
    uploadLogger("green", "yeah", "info", "upload inserted into db");
    job.updateProgress(99);
    // remove files from disk
    uploadLogger("green", "yeah", "info", "removing saved job files");
    await removeSavedJobFiles([
      jobData.audioFilePath,
      jobData.imageFilePath,
      jobData.compressedAudioFilePath,
      jobData.compressedImageFilePath,
    ]);

    job.updateProgress(100);
    return dbRes;
  }
  throw new Error("Failed to insert upload into db");
};

export const uploadTrackWorker = new Worker(
  UPLOAD_TRACK_QUEUE_NAME,
  uploadTrackProcessor,
  { connection: redisConnectionUpload },
);

export const uploadTrackWorkerEvents = initJobEvents(
  uploadTrackWorker,
  "upload-track",
);
