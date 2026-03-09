import { makeGqlRequest, type QueryArgs } from "../utils/makeGqlRequest";

export const updateAlbumConfigurationTxHash = async (
  releaseId: string,
  txHash: `0x${string}`,
  albumId: string,
  contractAddress: `0x${string}`,
  chainId: number,
  queryArgs: QueryArgs,
) => {
  const releaseAlbumId = {
    release_id: releaseId,
    album_id: albumId,
    contract_address: contractAddress,
    chain_id: chainId,
  };

  // note: we no longer use album mint configuration for anything EXCEPT tracking the transaction_id.
  // the existence of transaction_id tells us whether there are pending album setups to be made (including edits)
  const albumMintConfiguration = {
    release_id: releaseId,
    transaction_id: txHash,
    signed_token_data: "0x0",
    signed_token_data_json: {},
    signature: "0xDeprecated",
    max_token_id: 1,
  };

  // note: if there is already an album_mint_configuration, we only update the transaction_id (via the constraint conflict)
  const mutation = `
  mutation UpdateAlbumConfigurationHash($releaseId: uuid!, $albumId: String!, $releaseAlbumId: release_album_ids_insert_input!, $albumMintConfiguration: album_mint_configurations_insert_input!) {
    insert_release_album_ids_one(object: $releaseAlbumId, on_conflict: {
        constraint: release_album_ids_pkey
        update_columns: []
      }) {
      album_id
    }
    insert_album_mint_configurations_one(object: $albumMintConfiguration, on_conflict: {
      constraint: album_mint_configurations_pkey,
      update_columns: [transaction_id]
    }) {
      transaction_id
    }
    update_releases(where: { id: { _eq: $releaseId } }, _set: { album_id: $albumId }) {
      affected_rows
    }
  }
`;
  return await makeGqlRequest(
    mutation,
    { releaseId, albumId, releaseAlbumId, albumMintConfiguration },
    queryArgs,
  );
};
