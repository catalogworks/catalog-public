import type { GetCRContractForUserResponse } from "../types/gql/queries/getCRContractForUser";
import { makeGqlRequest } from "../utils/makeGqlRequest";
import type { SignatureData } from "./getTrackDataForId";

export interface CRCForUser {
  contract_address?: `0x${string}`;
  signature?: SignatureData;
  lazyReferralRewardsEnabled: boolean;
}

export const getCRContractForUser = async (
  userId: string,
  chainId: number,
): Promise<CRCForUser> => {
  const query = `
query GetCRContractByUserId($userId: String!, $chainId: Int!) {
  cr_contracts(
    where: {
      _and: [
        { chain_id: { _eq: $chainId } }
        { user_id: { _eq: $userId } }
      ]
    }
  ) {
    contract_address
    chain_id
    user_id
  }

  users_by_pk(id: $userId) {
    lazy_referral_rewards_enabled
  }

  collection_signatures(limit: 1, order_by: { nonce: desc }, where: {
    creator_id: { _eq: $userId }
    chain_id:   { _eq: $chainId }
  }) {
    signature
    signed_token_data
  }
}
`;

  // anonymous query is allowed here
  const data: GetCRContractForUserResponse = await makeGqlRequest(
    query,
    {
      userId,
      chainId,
    },
    {
      isAdmin: true,
    },
  );

  return {
    lazyReferralRewardsEnabled:
      data.users_by_pk?.lazy_referral_rewards_enabled ?? true,
    contract_address: data.cr_contracts[0]?.contract_address as `0x${string}`,
    signature: data.collection_signatures?.[0],
  };
};
