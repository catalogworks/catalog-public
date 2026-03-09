import { type Job, Worker } from "bullmq";
import type { HashedArweaveResult } from "../utils/files/hashUtils";
import type { Static } from "elysia";
import type { MimeTypes } from "../types/mimeTypes";
import { redisConnectionUpload } from "../config/redis";
import {
  generateMetadata,
  type JSONLike,
} from "@catalogworks/cdk-viem/metadata";
import { appendSha256s } from "../utils/files/hashUtils";
import { initJobEvents } from "../utils/jobs/jobEvents";
import {
  bulkUploadJSONToArweaveServices,
  type ArweaveResult,
  extractArweaveTxIdFromURI,
} from "../utils/upload/arweave";
import {
  type TrackMetadata,
  constructTrackMetadatas,
} from "../utils/metadata/metadata";
import { decryptToken } from "../utils/auth/encryption";
import type { UploadReleaseAndTracksResponse } from "../types/gql/mutations/insertReleaseAndTracks";
import { insertReleaseTracks } from "../mutations/insertReleaseTracks";
import { createScopedClog } from "../utils/logging";
import { UPLOAD_RELEASE_QUEUE_NAME } from "../config/queue";
import { toReleaseParams } from "../utils/mutation/release";
import { toBulkInsertTrackParams } from "../utils/mutation/track";
import { toGenreMutation, toTagMutation } from "../utils/mutation/tags";
import type {
  UploadReleaseJobDataSchema,
  UploadTrackReleaseJobDataSchema,
} from "../types/validation/uploadJobData";
import { constructShortURLs } from "../utils/slug/constructShortURLs";
import {
  getAllTagsAndGenresForJob,
  type TagsData,
} from "../queries/getAllTagsAndGenresForJob";
import { insertReleaseAndTracks } from "../mutations/insertReleaseAndTracks";
import { fetchMissingCollaboratorsAndMutateExistingUsers } from "../utils/collaborators/fetchMissingCollaborators";
import { insertUsers } from "../mutations/insertUsers";
import type { GetArweaveDataForTracks } from "../queries/getArweaveReferencesForTracks";
import type { EditReleaseJobData, EditTrackJobData } from "./editReleaseWorker";
import { validateUsers } from "../utils/slug/validateUser";
import { CustomError } from "../utils/jobs/jobErrors";
import { notifyDiscord } from "../utils/discord";
import { UNKNOWN_ERROR } from "../constants/jobErrors";
import { base, baseSepolia } from "viem/chains";
import type { ReleaseType } from "../types/releaseTypes";

const uploadLogger = createScopedClog("[upload-release]");

export type TrackJobData = Static<typeof UploadTrackReleaseJobDataSchema>;
export type UploadReleaseJobData = Static<typeof UploadReleaseJobDataSchema>;

export type ImageUploadResult = ArweaveResult & {
  mimeType: MimeTypes;
};

/**
 * Generates and uploads tracks metadata to arweave
 * @param job - an upload release job
 * @param artworkArweaveTxId - arweave tx. id for a release's artwork
 * @param artworkMimetype - the mimetype for a release's artwork
 * @returns list of arweave tx. id's and content hashes
 */
export const uploadTrackMetadatasToArweave = async (
  job: Job<UploadReleaseJobData | EditReleaseJobData>,
  artwork: ImageUploadResult,
  existingRefs?: GetArweaveDataForTracks["tracks"],
): Promise<HashedArweaveResult[]> => {
  // generate metadatas for each track
  const trackMetadatas: TrackMetadata[] = constructTrackMetadatas(
    job.data,
    artwork.txId,
    artwork.mimeType,
  );

  // ensure metadatas each conform to catalog's schema
  const validatedMetadata: string[] = trackMetadatas.map((track) =>
    generateMetadata("catalog-20220222", track as unknown as JSONLike),
  );

  const rootTxIds: (string | null)[] = [];
  for (const track of job.data.tracks) {
    const { id } = track as EditTrackJobData;

    if (!id || !existingRefs) {
      rootTxIds.push(null);
    } else {
      const arweaveURI = existingRefs.find((x) => x.id === id);
      if (!arweaveURI) {
        rootTxIds.push(null);
      } else {
        rootTxIds.push(
          extractArweaveTxIdFromURI(arweaveURI.arweave_tx_id_metadata) || null,
        );
      }
    }
  }
  // upload the validated metadatas to arweave
  const results: ArweaveResult[] = await bulkUploadJSONToArweaveServices(
    job.data.isDev,
    validatedMetadata,
    rootTxIds,
    {
      job,
      start: 10,
      end: 70,
    },
  );

  // calculate and append content hashes
  return appendSha256s(results, validatedMetadata);
};

/**
 * Uploads the artwork and tracks metadata for a release
 * @param job - the upload release job to upload to arweave
 * @returns the arweave results for the artwork and metadatas
 */
export const uploadReleaseToArweave = async (
  job: Job<UploadReleaseJobData>,
  existingRefs?: GetArweaveDataForTracks["tracks"],
) => {
  const jobData = job.data;

  // upload image to arweave (no need for compression)
  const artworkArweaveResult: ImageUploadResult = {
    txId: jobData.artworkTxId,
    mimeType: jobData.artworkMimeType as MimeTypes,
  };

  job.updateProgress(10);

  // upload each track's metadata to arweave
  const metadataArweaveResults = await uploadTrackMetadatasToArweave(
    job,
    artworkArweaveResult,
    existingRefs,
  );

  uploadLogger(
    "green",
    "observe",
    "info",
    "finished uploading track metadatas to arweave",
  );

  return {
    metadataArweaveResults,
    artworkArweaveResult,
  };
};

/**
 * Inserts into release_tracks table, mapping inserted tracks to release row
 * @param releaseAndTracksResponse - the response of the insertReleaseAndTracks mutation
 * @param decrytedToken - the decrypted bearer token for the user
 * @returns the releaseId and trackIds
 */
const mapAndInsertReleaseTracks = async (
  releaseAndTracksResponse: UploadReleaseAndTracksResponse,
  decryptedToken: string,
) => {
  const releaseId = releaseAndTracksResponse.insert_releases_one.id;
  const trackIds = releaseAndTracksResponse.insert_tracks.returning.map(
    (x) => x.id,
  );

  const releaseTracks = trackIds.map((trackId, i) => ({
    release_id: releaseId,
    track_id: trackId,
    order: i + 1,
  }));

  await insertReleaseTracks(releaseTracks, decryptedToken);

  return {
    releaseId,
    trackIds,
  };
};

/**
 * Persists a new release and associated tracks to the db
 * @param job - the upload release job to be persisted
 * @param artworkArweaveResult - arweave tx. id for the release artwork
 * @param metadataArweaveResults - list of arweave tx ids for the tracks metadata
 * @param decryptedToken - decrypted jwt needed by hasura mutation
 * @returns the releaseId and trackIds we inserted
 */
const writeReleaseToDB = async (
  job: Job<UploadReleaseJobData>,
  artworkArweaveResult: ArweaveResult,
  metadataArweaveResults: HashedArweaveResult[],
  tagsData: TagsData,
  decryptedToken: string,
) => {
  // requires 2 mutations
  const insertTrackParams = toBulkInsertTrackParams(
    job.data,
    artworkArweaveResult,
    metadataArweaveResults,
    tagsData,
  );

  job.updateProgress(72);

  const insertReleaseParams = toReleaseParams(
    job.data,
    artworkArweaveResult,
    toTagMutation(job.data.tags, tagsData),
    toGenreMutation(tagsData, job.data.genre),
    {
      includeCollaborators: true,
    },
  );

  job.updateProgress(75);

  // mutation 1: insert into releases, tracks, track_tags and release_tags
  const releaseAndTracksResponse = await insertReleaseAndTracks(
    insertReleaseParams,
    insertTrackParams,
    decryptedToken,
  );

  job.updateProgress(85);

  // mutation 2: insert release_tracks
  return await mapAndInsertReleaseTracks(
    releaseAndTracksResponse,
    decryptedToken,
  );
};

/**
 * Appends the generated data to the job and clean up
 * @param job - the upload release job
 * @param data - the releaseId and trackIds inserted by this job
 */
const appendToJobAndCleanUp = async (
  job: Job<UploadReleaseJobData>,
  data: {
    releaseId: string;
    trackIds: string[];
  },
  metadataArweaveResults: HashedArweaveResult[],
) => {
  const jobData = job.data;

  jobData.releaseId = data.releaseId;

  // write trackIds and arweave metadata for each track
  for (let i = 0; i < jobData.tracks.length; i++) {
    jobData.tracks[i].trackId = data.trackIds[i];
    jobData.tracks[i].arweaveTxIdMetadata = metadataArweaveResults[i].txId;
    jobData.tracks[i].contentHash = metadataArweaveResults[i].sha256_hash;
  }

  job.updateData(jobData);
};

const handleUploadError = (
  error: CustomError,
  jobData: UploadReleaseJobData,
) => {
  notifyDiscord("/uploadRelease", error, {
    userId: jobData.userId,
    notifyEng: !jobData.isDev,
  });
};

const alertUpload = (jobData: UploadReleaseJobData, releaseId: string) => {
  notifyDiscord(
    "/uploadRelease",
    undefined,
    {
      notifyEng: false,
      releaseId: releaseId,
      chainId: jobData.isDev ? baseSepolia.id : base.id,
      numberOfTracks: jobData.tracks.length,
      releaseType: jobData.type as ReleaseType,
      releaseVisibility: jobData.releaseVisibility,
      releaseDate: jobData.releaseDate || new Date().toISOString(),
    },
    "Uploaded Release",
  );
};

/**
 * Processes the entire upload release job
 * @param job - the upload release job to process
 */
const uploadReleaseProcessor = async (job: Job<UploadReleaseJobData>) => {
  try {
    uploadLogger("green", "observe", "info", `Processing job ${job.id}`);
    job.updateProgress(1);

    const tagsData = await getAllTagsAndGenresForJob(job.data);
    const decryptedToken = decryptToken(job.data.bearerEncrypted);

    job.updateProgress(5);

    await constructShortURLs(job, { isEditing: false }, decryptedToken);

    const { artworkArweaveResult, metadataArweaveResults } =
      await uploadReleaseToArweave(job);
    job.updateProgress(60);

    const usersToInsert = await fetchMissingCollaboratorsAndMutateExistingUsers(
      job.data,
    );
    job.updateProgress(65);

    const validatedUsers = await validateUsers(usersToInsert);
    job.updateProgress(67);

    if (validatedUsers.length > 0) {
      const { isDev } = job.data;
      console.log(
        `creating new ${isDev ? "dev" : "prod"} accounts for users`,
        validatedUsers,
      );
      await insertUsers(validatedUsers, isDev);
    }
    job.updateProgress(70);

    const { releaseId, trackIds } = await writeReleaseToDB(
      job,
      artworkArweaveResult,
      metadataArweaveResults,
      tagsData,
      decryptedToken,
    );
    job.updateProgress(90);

    await appendToJobAndCleanUp(
      job,
      { releaseId, trackIds },
      metadataArweaveResults,
    );
    job.updateProgress(100);

    alertUpload(job.data, releaseId);
  } catch (error) {
    if (error instanceof CustomError) {
      handleUploadError(error, job.data);
    } else {
      handleUploadError(
        new CustomError(UNKNOWN_ERROR, "unknown error"),
        job.data,
      );
    }
    throw error;
  }
};

export const uploadReleaseWorker = new Worker(
  UPLOAD_RELEASE_QUEUE_NAME,
  uploadReleaseProcessor,
  { connection: redisConnectionUpload },
);

export const uploadReleaseWorkerEvents = initJobEvents(
  uploadReleaseWorker,
  "upload-release",
);
