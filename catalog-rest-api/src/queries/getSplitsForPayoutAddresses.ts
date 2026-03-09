import type { SupportedChainId } from "../types/chains";
import type { SplitsCreation, SplitsResponse } from "../types/splits";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getSplitsForPayoutAddresses = async (
  payoutAddresses: `0x${string}`[],
  chainId: SupportedChainId,
): Promise<SplitsCreation[]> => {
  const query = `
query GetSplitsByAddresses($addresses: [String!]!, $chainId: Int!) {
  splits_creation(where:
{ chain_id: {_eq: $chainId}, split_address: {_in: $addresses} },
  ){
    split_address
    split
    salt
    owner
    creator
    chain_id
    transaction_hash
  }
}
`;

  try {
    const data: SplitsResponse = await makeGqlRequest(
      query,
      {
        addresses: payoutAddresses,
        chainId,
      },
      {
        isAdmin: true,
      },
    );
    return data.splits_creation;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
