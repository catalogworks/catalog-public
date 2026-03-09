import type { TagParams } from "../../types/gql/mutations/insertReleaseAndTracks";
import { getTagsByName } from "../../queries/getTagsByName";
import type {
  ReleaseTagParams,
  TrackTagParams,
} from "../../types/gql/mutations/updateRelease";
import type {
  EditReleaseJobData,
  EditTrackJobData,
} from "../../workers/editReleaseWorker";
import type { TagsData } from "../../queries/getAllTagsAndGenresForJob";

/**
 * Converts a genre name to a mutation-ready tagId
 * @param genre - optional genre name
 * @returns tagId, if it exists
 */
export const toGenreMutation = (
  tagsData: TagsData,
  genre?: string,
): string | undefined => {
  if (!genre) {
    return;
  }
  return tagsData[genre];
};

/**
 * Converts a list of tags to a mutation-ready object
 * @param tags - list of tag names
 * @returns Object containing tag.ids to be used in a mutation variable
 */
export const toTagMutation = (
  tags: string[],
  tagsData: TagsData,
): TagParams => {
  const tagIds = tags.map((tag) => tagsData[tag]);
  return {
    data: tagIds.map((tagId) => ({
      tag_id: tagId,
    })),
  };
};

export const toEditTrackTagsParams = (
  track: EditTrackJobData,
  tagsData: TagsData,
): TrackTagParams[] => {
  const tagIds = track.tags.map((tag) => tagsData[tag]);
  return tagIds.map((tag_id) => ({
    tag_id,
    track_id: track.id as string,
  }));
};

export const toEditReleaseTagsParams = (
  release: EditReleaseJobData,
  tagsData: TagsData,
): ReleaseTagParams[] => {
  const tagIds = release.tags.map((tag) => tagsData[tag]);
  return tagIds.map((tag_id) => ({
    tag_id,
    release_id: release.releaseId,
  }));
};
