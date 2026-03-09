import type { GetCRContractReferralRewardStatusResponse } from "../types/gql/queries/getCRContractReferralRewardStatus";
import { makeGqlRequest } from "../utils/makeGqlRequest";


export interface CRContractReferralRewardStatus {
    enabled: boolean;
    contract_address: `0x${string}`;
}

export const getCRContractReferralRewardStatus = async (
    crcAddress: `0x${string}`,
    chainId: number,
): Promise<CRContractReferralRewardStatus> => {

    const query = /*gql*/ `
    query getCRContractReferralRewardStatus($crcAddress: String!, $chainId: squidward_numeric!) {
        squidward_ {
            cr_contract(where: {_and: [{contract_address: {_eq: $crcAddress}}, {chain_id: {_eq: $chainId}}]}) {
                is_referral_reward_enabled
                contract_address
                chain_id
            }
        }
    }
    `;

    const data: GetCRContractReferralRewardStatusResponse = await makeGqlRequest(
        query,
        {
            crcAddress,
            chainId,
        },
        {
            isAdmin: true
        }
    );

    return {
        enabled: data.squidward_.cr_contract[0]?.is_referral_reward_enabled,
        contract_address: data.squidward_.cr_contract[0]?.contract_address as `0x${string}`,
    };
};