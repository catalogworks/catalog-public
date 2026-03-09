import {
  AddTrackToBookmarksDocument,
  IsTrackBookmarkedForUserDocument,
  RemoveBookmarkByIdDocument,
} from "@/types/__generated__/hasura/types";
import { makeGqlRequest } from "@/utils/services";

export const addBookmark = async (trackId: string, userId: string) => {
  try {
    const objects = {
      track_id: trackId,
      user_id: userId,
    };
    const bookmark = await makeGqlRequest(AddTrackToBookmarksDocument, {
      objects,
    });
    return bookmark;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const removeBookmark = async (bookmarkId: string) => {
  try {
    const removal = await makeGqlRequest(RemoveBookmarkByIdDocument, {
      bookmarkId,
    });
    return removal;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const checkBookmark = async (trackId: string, userId: string) => {
  try {
    const bookmarks = await makeGqlRequest(IsTrackBookmarkedForUserDocument, {
      trackId,
      userId,
    });
    return bookmarks;
  } catch (err) {
    console.error(err);
    throw err;
  }
};
