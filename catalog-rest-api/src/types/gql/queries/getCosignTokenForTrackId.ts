export interface GetCosignTokenForTrackIdResponse {
  tracks: {
    token: {
      cosign_tokens: {
        token_id?: string | number;
        cosign_contract_address?: `0x${string}`;
      }[];
    }[];
  }[];
}
