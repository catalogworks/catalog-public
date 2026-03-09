import type {
  Squidward_Cnft,
  Tracks,
  Uploads,
} from "@/types/__generated__/hasura/types";
import { makeAxiosRequest } from "@/utils/services";

export const restoreNFT = async (
  track: Tracks,
  cnft: Squidward_Cnft,
  upload: Uploads,
) => {
  if (track) {
    const { id: trackId, nft_content_hash: contentHash } = track;
    const {
      data: { nft_id },
    } = await makeAxiosRequest("/api/restoreNFT", {
      method: "POST",
      payload: { contentHash, trackId },
    });
    return nft_id;
  } else {
    const { content_hash: contentHash } = cnft;
    const {
      data: { nft_id },
    } = await makeAxiosRequest("/api/restoreNFT", {
      method: "POST",
      payload: { contentHash, upload },
    });
    return nft_id;
  }
};
