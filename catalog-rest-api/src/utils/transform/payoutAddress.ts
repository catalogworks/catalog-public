import type { EditTrackJobData } from "../../workers/editReleaseWorker";
import type { TrackJobData } from "../../workers/uploadReleaseWorker";

/**
 * For tracks where payout address is empty, sets it to the user's ID
 */
export const handleEmptyPayoutAddressForTrack = <
  T extends TrackJobData | EditTrackJobData,
>(
  track: T,
  userId: string,
): T => {
  if (!track.payoutAddress) {
    track.payoutAddress = userId;
  }
  return track;
};
