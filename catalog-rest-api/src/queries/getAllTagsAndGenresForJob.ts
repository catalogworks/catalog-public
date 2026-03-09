import { getTagsByName } from "../queries/getTagsByName";
import type { EditReleaseJobData } from "../workers/editReleaseWorker";
import type { UploadReleaseJobData } from "../workers/uploadReleaseWorker";

type TagId = string;

export type TagsData = {
  [name: string]: TagId;
};

/**
 * Fetches all tags and genres for a given job, returning a mapping from name to tagId
 * @param jobData - The job data to fetch tags for
 * @returns A mapping from tag name to tagId
 */
export const getAllTagsAndGenresForJob = async (
  jobData: EditReleaseJobData | UploadReleaseJobData,
): Promise<TagsData> => {
  const trackTagsToFetch: string[] = Array.from(
    new Set(jobData.tracks.flatMap((track) => track.tags)),
  );

  const tagsToFetch = Array.from(
    new Set([...jobData.tags, ...trackTagsToFetch]),
  );

  if (jobData.genre && !tagsToFetch.includes(jobData.genre)) {
    tagsToFetch.push(jobData.genre);
  }

  const res = await getTagsByName(tagsToFetch);
  const tagsData: TagsData = {};
  for (const { id, name } of res.tags) {
    tagsData[name] = id;
  }
  return tagsData;
};
