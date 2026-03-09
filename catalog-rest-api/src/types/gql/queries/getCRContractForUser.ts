export interface GetCRContractForUserResponse {
  cr_contracts: {
    contract_address: `0x${string}`;
    chain_id: number;
    user_id: string;
  }[];

  users_by_pk?: {
    lazy_referral_rewards_enabled: boolean;
  };

  collection_signatures: {
    signed_token_data: `0x${string}`;
    signature: `0x${string}`;
  }[];
}
