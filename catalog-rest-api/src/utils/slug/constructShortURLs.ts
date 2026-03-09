import type { Job } from "bullmq";
import { getReleaseInfo } from "../../queries/getReleaseInfo";
import type { UploadReleaseJobData } from "../../workers/uploadReleaseWorker";
import { constructSlug } from "./slug";
import { getTracksBySlugBatch } from "../../queries/getTracksBySlugBatch";
import { checkPrivateUrlConflicts } from "../../queries/checkPrivateUrlConflicts";
import type {
  EditReleaseJobData,
  EditTrackJobData,
} from "../../workers/editReleaseWorker";
import { randomBytes } from "crypto";
import type { GetReleaseInfoResponse } from "../../types/gql/queries/getReleaseInfo";

// Define a store interface to abstract the data layer
export interface ShortURLStore {
  getReleaseInfo: (
    releaseId: string,
    jwt: string,
  ) => Promise<GetReleaseInfoResponse["releases_by_pk"]>;
  getTracksBySlugBatch: (
    releaseShortUrls: string[],
    trackShortUrls: string[],
    userId: string,
  ) => Promise<{
    releaseShortUrls: Set<string>;
    trackShortUrls: Set<string>;
  }>;
  checkPrivateUrlConflicts: (
    privateUrls: string[],
    userId: string,
  ) => Promise<Set<string>>;
}

// Default store implementation that uses the real database functions
export const createDefaultStore = (): ShortURLStore => ({
  getReleaseInfo: async (releaseId: string, jwt: string) => {
    return getReleaseInfo(releaseId, jwt);
  },
  getTracksBySlugBatch: async (
    releaseShortUrls: string[],
    trackShortUrls: string[],
    userId: string,
  ) => {
    return getTracksBySlugBatch(releaseShortUrls, trackShortUrls, userId);
  },
  checkPrivateUrlConflicts: async (privateUrls: string[], userId: string) => {
    return checkPrivateUrlConflicts(privateUrls, userId);
  },
});

/**
 * Generates a random alphanumeric suffix for private URLs
 * @param length - The length of the random suffix (default: 8)
 * @returns A random alphanumeric string
 */
const generateRandomSuffix = (length = 8): string => {
  return randomBytes(Math.ceil(length / 2))
    .toString("hex")
    .slice(0, length);
};

/**
 * Generates a unique private URL for a release using the short_url as prefix
 * @param shortUrl - The short URL to use as prefix
 * @param userId - The user ID for conflict checking
 * @param store - Store for database operations
 * @param existingPrivateUrls - Set of private URLs already assigned in current batch
 * @returns A unique private URL
 */
export const generatePrivateURL = async (
  shortUrl: string,
  userId: string,
  store: ShortURLStore,
  existingPrivateUrls: Set<string> = new Set(),
): Promise<string> => {
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const suffix = generateRandomSuffix();
    const privateUrl = `${shortUrl}${suffix}`;

    // Check if this private URL conflicts with existing ones in the database
    const conflictingUrls = await store.checkPrivateUrlConflicts(
      [privateUrl],
      userId,
    );

    // Check if it conflicts with URLs already assigned in this batch
    if (
      !conflictingUrls.has(privateUrl) &&
      !existingPrivateUrls.has(privateUrl)
    ) {
      return privateUrl;
    }

    attempts++;
  }

  // Fallback: use timestamp if we can't generate a unique URL after maxAttempts
  const timestampSuffix = Math.floor(Date.now() / 1000).toString();
  return `${shortUrl}${timestampSuffix}`;
};

/**
 * Constructs unique short URLs for a music release and its tracks, ensuring
 * uniqueness across the database and within the current upload/edit batch.
 * This function supports both new release uploads and edits to existing releases,
 * handling slug generation and conflict resolution for release and track URLs.
 *
 * @param job - The BullMQ job containing release and track data (either `UploadReleaseJobData` or `EditReleaseJobData`).
 * @param options - Options object with an `isEditing` flag to indicate whether this is an edit or a new upload.
 * @param jwt - JWT token for authentication when querying existing release data from the database.
 * @param store - Optional store for database operations, useful for testing with mocks.
 *
 *
 * - **Uniqueness**: Guarantees that all `shortURL` values are unique across the database and within the current batch,
 *   satisfying database constraints and preventing conflicts.
 * - **Edge Cases**:
 *   - Handles duplicate track titles within the same release by ensuring unique `shortURL` values.
 *   - Manages conflicts when track or release titles match existing entries across different releases.
 *
 * @returns Updates the `job` data with the constructed `shortURL` values for the release and each track.
 */
export const constructShortURLs = async (
  job: Job<UploadReleaseJobData | EditReleaseJobData>,
  { isEditing }: { isEditing: boolean },
  jwt: string,
  store: ShortURLStore = createDefaultStore(),
) => {
  const jobData = job.data;

  // Handle existing release case
  const existingRelease =
    isEditing && jobData.releaseId
      ? await store.getReleaseInfo(jobData.releaseId, jwt)
      : undefined;

  // Batch process all titles
  const trackTitles = [...jobData.tracks.map((track) => track.title)];

  // Generate base slugs without timestamps (for each track)
  const baseSlugMap = new Map(
    trackTitles.map((title) => [
      title,
      constructSlug(title.normalize("NFKD"), false),
    ]),
  );

  const shortReleaseSlug = constructSlug(
    jobData.title.normalize("NFKD"),
    false,
  );

  // Fetch all existing short_urls that may conflict in one query
  const { releaseShortUrls, trackShortUrls } = await store.getTracksBySlugBatch(
    [shortReleaseSlug],
    Array.from(baseSlugMap.values()),
    jobData.userId,
  );

  // Process release short_url
  if (
    isEditing &&
    existingRelease?.title === jobData.title &&
    existingRelease.short_url
  ) {
    // Re-use release short_url on edit (when title has not changed)
    jobData.shortURL = existingRelease.short_url;
  } else if (releaseShortUrls.has(shortReleaseSlug)) {
    // There exists some release with the same short_url, so construct a new one with timestamp
    const timestampedReleaseSlug = constructSlug(
      jobData.title.normalize("NFKD"),
      true,
    );
    jobData.shortURL = timestampedReleaseSlug;
  } else {
    jobData.shortURL = shortReleaseSlug;
  }

  // Generate private URL for the release
  if (
    isEditing &&
    existingRelease?.title === jobData.title &&
    existingRelease.private_url
  ) {
    // Re-use existing private_url when title hasn't changed
    jobData.privateURL = existingRelease.private_url;
  } else {
    // Generate new private URL using the determined shortURL as prefix
    jobData.privateURL = await generatePrivateURL(
      jobData.shortURL as string, // generated at start of job
      jobData.userId,
      store,
    );
  }

  // Initialize a set to track short_urls assigned in this batch
  const assignedTrackShortUrls = new Set<string>();

  // Process track short_urls
  for (const track of jobData.tracks) {
    const existingTrack = existingRelease?.tracks.find(
      (x) => x.track.id === (track as EditTrackJobData).id,
    );
    if (isEditing && existingTrack?.track.title === track.title) {
      // Re-use existing track's slug and short_url if title hasn't changed
      track.slug = existingTrack.track.slug;
      track.shortURL = existingTrack.track.short_url;
    } else {
      // Handle new tracks or tracks with changed titles
      // biome-ignore lint/style/noNonNullAssertion: non-null assertion allowed, title will exist
      const baseSlug = baseSlugMap.get(track.title)!;
      const timestampedSlug = constructSlug(
        track.title.normalize("NFKD"),
        true,
      );

      if (
        !trackShortUrls.has(baseSlug) &&
        !assignedTrackShortUrls.has(baseSlug)
      ) {
        // Use base slug if it's not taken in the database and not assigned in this batch
        track.shortURL = baseSlug;
        assignedTrackShortUrls.add(baseSlug);
      } else {
        // Generate a unique slug and ensure it's not already used

        let uniqueSlug = timestampedSlug;
        while (
          trackShortUrls.has(uniqueSlug) ||
          assignedTrackShortUrls.has(uniqueSlug) // handles case w. duplicate track titles within this release
        ) {
          uniqueSlug = constructSlug(track.title.normalize("NFKD"), true);
        }
        track.shortURL = uniqueSlug;
        assignedTrackShortUrls.add(uniqueSlug);
      }

      // Set track.slug to timestampedSlug (consistent with original behavior)
      track.slug = timestampedSlug;
    }
  }

  job.updateData(jobData);
};
