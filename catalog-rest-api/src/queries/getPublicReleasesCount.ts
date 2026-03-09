import type { Address } from "viem";
import type { SupportedChainId } from "../types/chains";
import { makeGqlRequest } from "../utils/makeGqlRequest";

interface GetPublicReleasesCountResponse {
  releases_aggregate: {
    aggregate: {
      count: number;
    };
  };
}

export const getPublicReleasesCount = async (
  userId: Address,
  chainId: SupportedChainId,
): Promise<number> => {
  const query = `
query GetPublicReleasesCount($userId: String!, $chainId: Int!) {
  releases_aggregate(where:{chain_id: {_eq: $chainId} is_hidden_by_artist: {_eq:false} creator_id:{_eq: $userId}}) {
    aggregate {
      count
    }
  }
}
`;

  const data: GetPublicReleasesCountResponse = await makeGqlRequest(
    query,
    {
      userId,
      chainId,
    },
    { isAdmin: true },
  );
  return data.releases_aggregate.aggregate.count;
};
