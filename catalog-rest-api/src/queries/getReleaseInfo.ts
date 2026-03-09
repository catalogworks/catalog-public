import type {
  GetReleaseInfoResponse,
  GetReleaseInfoWithSignaturesResponse,
} from "../types/gql/queries/getReleaseInfo";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getReleaseInfo = async (
  releaseId: string,
  bearerToken?: string,
  isAdmin?: boolean,
) => {
  const query = `
      query GetReleaseInfo($releaseId: uuid!) {
        releases_by_pk(id: $releaseId) {
          title,
          short_url
          private_url
          creator_id
          album_id
          chain_id
          is_hidden_by_artist
          price
          tracks {
            track {
              id
              title
              slug
              nft_id
              short_url
              track_signatures {
                transaction_hash
              }
            }
          }
        }
      }
    `;

  const data: GetReleaseInfoResponse = await makeGqlRequest(
    query,
    {
      releaseId,
    },
    isAdmin ? { isAdmin: true } : { bearerToken },
  );
  return data.releases_by_pk;
};

export const getReleaseInfoWithSignatures = async (
  releaseId: string,
  contractAddress: `0x${string}`,
  bearerToken?: string,
  isAdmin?: boolean,
) => {
  const data = await getFullReleaseInfoWithSignatures(
    releaseId,
    contractAddress,
    bearerToken,
    isAdmin,
  );
  return data.releases_by_pk;
};

export const getFullReleaseInfoWithSignatures = async (
  releaseId: string,
  contractAddress: `0x${string}`,
  bearerToken?: string,
  isAdmin?: boolean,
) => {
  const query = `
query GetReleaseInfoWithSignatures($releaseId: uuid!, $contractAddress: String!) {
  squidward_ {
    cr_token_aggregate(where: {contract_address: {_eq: $contractAddress } } ) {
      aggregate {
        max {
          token_index
        }
      }
    }
  }

  releases_by_pk(id: $releaseId) {
    title,
    short_url
    creator_id
    album_id
    is_hidden_by_artist
    price
    chain_id
    payout_address
    tracks {
      track {
        id
        nft_id
        track_signatures {
          signature
          signed_token_data
          transaction_hash
        }
      }
    }
  }
}
    `;

  const data: GetReleaseInfoWithSignaturesResponse = await makeGqlRequest(
    query,
    {
      releaseId,
      contractAddress,
    },
    isAdmin ? { isAdmin: true } : { bearerToken },
  );
  return data;
};
