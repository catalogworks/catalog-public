import { type Job, Worker } from "bullmq";
import type { HashedArweaveResult } from "../utils/files/hashUtils";
import type { Static } from "elysia";
import { redisConnectionUpload } from "../config/redis";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { decryptToken } from "../utils/auth/encryption";
import { EDIT_RELEASE_QUEUE_NAME } from "../config/queue";
import type {
  EditReleaseJobDataSchema,
  EditTrackReleaseJobDataSchema,
} from "../types/validation/uploadJobData";
import { uploadReleaseToArweave } from "./uploadReleaseWorker";
import { updateRelease } from "../mutations/updateRelease";
import { constructShortURLs } from "../utils/slug/constructShortURLs";
import { getAllTagsAndGenresForJob } from "../queries/getAllTagsAndGenresForJob";
import { prepareAndConstructUpdateRelease } from "../utils/mutation/prepareAndConstructUpdateRelease";
import {
  fetchMissingCollaborators,
  fetchMissingCollaboratorsAndMutateExistingUsers,
} from "../utils/collaborators/fetchMissingCollaborators";
import { insertUsers } from "../mutations/insertUsers";
import {
  getArweaveReferencesForTracks,
  type GetArweaveDataForTracks,
} from "../queries/getArweaveReferencesForTracks";
import { validateUsers } from "../utils/slug/validateUser";
import { getArchivedTracks } from "../queries/getArchivedTracks";
import type { UpdateArchivedTrackParams } from "../types/gql/mutations/updateArchivedTracks";
import { CustomError } from "../utils/jobs/jobErrors";
import { notifyDiscord } from "../utils/discord";
import { UNKNOWN_ERROR } from "../constants/jobErrors";
import type { UpdateReleaseArguments } from "../utils/mutation/constructMutation";

export type EditTrackJobData = Static<typeof EditTrackReleaseJobDataSchema>;
export type EditReleaseJobData = Static<typeof EditReleaseJobDataSchema>;

/**
 * fetches remaining dependencies and executes mutation to edit the entire release
 * and associated tracks, collaborators, and tags.
 */
const writeEditReleaseToDB = async (
  jobData: EditReleaseJobData,
  updateReleaseArguments: UpdateReleaseArguments,
): Promise<string[]> => {
  const res = await updateRelease(updateReleaseArguments);

  // get the track ids for the inserted and updated tracks
  const insertedTrackIds = res.insert_tracks.returning.map((t) => t.id);
  const trackIds: string[] = [];
  let insertions = 0;
  for (const track of jobData.tracks) {
    const trackId = track.id || insertedTrackIds[insertions++];
    trackIds.push(trackId);
  }

  return trackIds;
};

/**
 * Updates the generated data to the job -- including row ids and arweave tx. ids
 * @param job - the upload release job
 * @param metadataArweaveResults - the arweave tx ids for the tracks edited
 * @param trackIds - the ids for the tracks edited
 */
const updateJobData = (
  job: Job<EditReleaseJobData>,
  metadataArweaveResults: HashedArweaveResult[],
  trackIds: string[],
) => {
  for (let i = 0; i < job.data.tracks.length; i++) {
    job.data.tracks[i].arweaveTxIdMetadata = metadataArweaveResults[i].txId;
    job.data.tracks[i].contentHash = metadataArweaveResults[i].sha256_hash;
    job.data.tracks[i].trackId = trackIds[i];
  }

  job.updateData(job.data);
};

/**
 * Fetch the arweave metadata uris for a job,for creating mutable references
 * */
export const fetchArweaveMetadataRootsForJob = async (
  job: Job<EditReleaseJobData>,
): Promise<GetArweaveDataForTracks["tracks"]> => {
  const trackIds = job.data.tracks
    .map((x) => x.id)
    .filter((x) => x !== undefined) as string[];

  const arweaveRefs = await getArweaveReferencesForTracks(trackIds);
  return arweaveRefs.tracks;
};

const constructUpdateArchivedTrackPrams = async (
  job: Job<EditReleaseJobData>,
  bearerToken: string,
): Promise<UpdateArchivedTrackParams[]> => {
  // fetch trackIds that will become archived and latest album_id for release
  const trackIds: string[] = job.data.tracks
    .filter((x) => x.id)
    .map((x) => x.id as string);
  const res = await getArchivedTracks(
    job.data.releaseId,
    trackIds,
    bearerToken,
  );

  return res.tracks.map((x) => ({
    id: x.track.id,
    archived_album_id: res.album_id,
  }));
};

const handleEditError = (error: CustomError, jobData: EditReleaseJobData) => {
  notifyDiscord("/editRelease", error, {
    releaseId: jobData.releaseId,
    notifyEng: !jobData.isDev,
  });
};

/**
 * Processes the entire edit release job
 * @param job - the edit release job to process
 */
const editReleaseProcessor = async (job: Job<EditReleaseJobData>) => {
  try {
    const decryptedToken = decryptToken(job.data.bearerEncrypted);
    job.updateProgress(1);
    const tagsData = await getAllTagsAndGenresForJob(job.data);

    await constructShortURLs(job, { isEditing: true }, decryptedToken);

    job.updateProgress(3);

    // fetch any existing metadata uris that we use mutable refs to udpate

    const existingRefs = await fetchArweaveMetadataRootsForJob(job);
    job.updateProgress(6);

    const { metadataArweaveResults, artworkArweaveResult } =
      await uploadReleaseToArweave(job, existingRefs);

    job.updateProgress(15);

    const usersToInsert = await fetchMissingCollaboratorsAndMutateExistingUsers(
      job.data,
    );
    job.updateProgress(25);

    const validatedUsers = await validateUsers(usersToInsert);
    job.updateProgress(40);

    if (validatedUsers.length > 0) {
      const { isDev } = job.data;
      console.log(
        `creating new ${isDev ? "dev" : "prod"} accounts for users`,
        validatedUsers,
      );
      await insertUsers(validatedUsers, isDev);
    }

    const archivedTrackParams = await constructUpdateArchivedTrackPrams(
      job,
      decryptedToken,
    );

    job.updateProgress(50);

    if (archivedTrackParams.length > 0) {
      console.log("archived tracks=", archivedTrackParams);
    } else {
      console.log("no tracks to archive");
    }

    const updateReleaseArguments = prepareAndConstructUpdateRelease(
      job.data,
      metadataArweaveResults,
      artworkArweaveResult,
      tagsData,
      archivedTrackParams,
    );

    job.updateProgress(65);

    const trackIds = await writeEditReleaseToDB(
      job.data,
      updateReleaseArguments,
    );

    job.updateProgress(85);

    updateJobData(job, metadataArweaveResults, trackIds);

    job.updateProgress(100);
  } catch (error) {
    if (error instanceof CustomError) {
      handleEditError(error, job.data);
    } else {
      handleEditError(
        new CustomError(UNKNOWN_ERROR, "unknown error"),
        job.data,
      );
    }
    throw error;
  }
};

export const editReleaseWorker = new Worker(
  EDIT_RELEASE_QUEUE_NAME,
  editReleaseProcessor,
  { connection: redisConnectionUpload },
);

export const editReleaseWorkerEvents = initJobEvents(
  editReleaseWorker,
  "edit-release",
);
