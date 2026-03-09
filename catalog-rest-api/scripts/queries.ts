/**
 * GraphQL queries for split correction
 */

import { makeGqlRequest } from "../src/utils/makeGqlRequest";
import type { Address } from "viem";
import type { ReleaseResponse, ReleasesResponse } from "./types";

/**
 * Fetches detailed release information for correction
 * @param releaseId ID of the release to be corrected
 * @returns Release information or undefined if not found
 */
export const getReleaseToFix = async (releaseId: string) => {
  const query = `
    query GetReleaseInfoForError($releaseId: uuid!) {
      releases_by_pk(id: $releaseId) {
        title
        is_hidden_by_artist
        album_id
        payout_address
        creator {
          id
          handle
          name
          cr_contracts {
            contract_address
            chain_id
          }
        }
        chain_id
        short_url
        splits {
          split_address
          transaction_hash
          owner
          creator
          salt
          split
          chain_id
        }
        creator {
          handle
          name
        }
        tracks {
          track {
            id
            title
            short_url
            splits {
              split_address
              transaction_hash
              owner
              creator
              salt
              split
              chain_id
            }
          }
        }
      }
    }
  `;

  const data: ReleaseResponse = await makeGqlRequest(
    query,
    {
      releaseId,
    },
    { isAdmin: true },
  );

  return data?.releases_by_pk;
};

/**
 * Gets all releases that need to be corrected based on user IDs
 * @param userIds Array of user IDs to search for in release collaborators
 * @returns List of releases that need correction
 */
export const getExistingReleases = async (userIds: Address[]) => {
  const query = `
    query GetReleasesToBackfill($ids: [String!]) {
      releases(where:{release_collaborators:{user:{id:{_in: $ids}}}}, order_by: {created_at: desc}) {
        id
        title
        album_id
        short_url
        is_hidden_by_artist
        creator {
          handle
        }
      }
    }
  `;

  const data: ReleasesResponse = await makeGqlRequest(
    query,
    {
      ids: userIds,
    },
    { isAdmin: true },
  );

  return data?.releases;
};
