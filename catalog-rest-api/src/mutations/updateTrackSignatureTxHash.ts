import type { TrackSignature } from "../utils/engine/updateTokenIdsFromLogs";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const updateTrackSignatureTxHash = async (
  trackSignatures: TrackSignature[],
) => {
  const mutation = `
  mutation UpdateTrackSignatureHash($trackSignatures: [track_signatures_insert_input!]!) {
    insert_track_signatures(objects: $trackSignatures, on_conflict: {
        constraint: track_signatures_pkey,
        update_columns: [transaction_hash]
      }) {
        affected_rows
    }
  }
`;
  return await makeGqlRequest(
    mutation,
    { trackSignatures },
    {
      isAdmin: true,
    },
  );
};
