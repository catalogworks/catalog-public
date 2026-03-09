export interface GetCRContractReferralRewardStatusResponse {
    squidward_: {
        cr_contract: {
            is_referral_reward_enabled: boolean;
            contract_address: `0x${string}`;
            chain_id: number;
        }[];
    };
}   