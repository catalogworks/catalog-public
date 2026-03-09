import type { SupportedChainId } from "../types/chains";
import type { SplitsCreation, SplitsResponse } from "../types/splits";
import { makeGqlRequest } from "../utils/makeGqlRequest";


export const getSplitsForRecipientAddress = async (
    recipientAddress: `0x${string}`,
    chainId: SupportedChainId,
): Promise<SplitsCreation[]> => {
    const query = `
    query FilterSplitsByRecipient( $chainId: Int!, $input: jsonb) {
  splits_creation(
    where: {
      split: {
  			_contains: $input
      },
      chain_id: {_eq: $chainId}
    }
  ) {
    split_address
    split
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
                chainId,
                input: {
                    recipients: [`0x${recipientAddress}`]
                }
            },
            {
                isAdmin: true,
            }
        );
        return data.splits_creation;
    } catch (error) {
        console.error(error);
        throw error;
    }
}