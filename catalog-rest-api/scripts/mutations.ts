import type { SplitsCreation } from "../src/types/splits";
import { makeGqlRequest } from "../src/utils/makeGqlRequest";
import type { EntityType } from "./types";

export const updateSplitForRelease = async (
  releaseId: string,
  split: SplitsCreation,
  prevPayoutAddress: string,
) => {
  const mutation = `
      mutation StoreSplits($prevPayoutAddress: String!, $releaseId: uuid!, $payoutAddress: String!, $split: jsonb!, $salt: String! ) {
        update_splits_creation(where: {split_address: {_eq: $prevPayoutAddress}}, _set: {salt: $salt, transaction_hash: null, split_address: $payoutAddress, split: $split}) {
            affected_rows
        }
        update_releases(where: {id: {_eq: $releaseId}}, _set: {payout_address: $payoutAddress}) {
            affected_rows
        }
      }
    `;

  return await makeGqlRequest(
    mutation,
    {
      salt: split.salt,
      releaseId,
      prevPayoutAddress,
      split: {
        ...split.split,
        split_address: split.split_address.toLowerCase(),
      },
      payoutAddress: split.split_address.toLowerCase(),
    },
    { isAdmin: true },
  );
};

export const updateSplitForTrack = async (
  trackId: string,
  split: SplitsCreation,
  prevPayoutAddress: string,
) => {
  const mutation = `
      mutation StoreSplits($prevPayoutAddress: String!, $trackId: uuid!, $payoutAddress: String!, $split: jsonb!, $salt: String! ) {
        update_splits_creation(where: {split_address: {_eq: $prevPayoutAddress}}, _set: {salt: $salt, transaction_hash: null, split_address: $payoutAddress, split: $split}) {
            affected_rows
        }
        update_tracks(where: {id: {_eq: $trackId}}, _set: {payout_address: $payoutAddress}) {
            affected_rows
        }
      }
    `;

  return await makeGqlRequest(
    mutation,
    {
      salt: split.salt,
      trackId,
      prevPayoutAddress,
      split: {
        ...split.split,
        split_address: split.split_address.toLowerCase(),
      },
      payoutAddress: split.split_address.toLowerCase(),
    },
    { isAdmin: true },
  );
};
