import type { GetReleaseInfoResponse } from "../../types/gql/queries/getReleaseInfo";

export const getTracksToSetupOrEdit = (
  releaseInfo: GetReleaseInfoResponse["releases_by_pk"],
) => {
  const trackIdsToSetup = releaseInfo.tracks
    .filter((x) => x.track.nft_id === null) // no nft_id means we setup
    .map((x) => x.track.id);

  const trackIdsToEdit = releaseInfo.tracks
    .filter(
      (x) =>
        x.track.nft_id !== null && // contains nft_id
        !x.track.track_signatures[0]?.transaction_hash, // pending track_signature
    )
    .map((x) => x.track.id);

  return { trackIdsToSetup, trackIdsToEdit };
};
