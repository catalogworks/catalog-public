import type { CatalogSchemaVersion } from "../types/metadataSchemas";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export interface CRCTrackData {
  nft_id: string | null;
  contract_address: string;
  nft_content_hash: `0x${string}`;
  id: string;
  artist_id: string;
  artist_fee: number;
  title: string;
  duration: number;
  ipfs_hash_audio: string | null;
  slug: string;
  short_url: string;
  arweave_tx_id_artwork: string;
  arweave_tx_id_lossless_audio: string | null;
  arweave_tx_id_compressed_audio: string;
  price: number;
  arweave_tx_id_metadata: string;
  mime_type: string;
  version: CatalogSchemaVersion;
  chain_id: number;
  payout_address: string;

  track_signatures: {
    signature: `0x${string}`;
    signed_token_data: `0x${string}`;
    transaction_hash?: `0x${string}` | null;
  }[];
}
export interface CRCState {
  squidward_: {
    cr_token_aggregate: {
      aggregate: {
        max: {
          token_index: number | null;
        };
      };
    };
  };
  releases: {
    id: string;
    title: string;
    tracks: {
      track: CRCTrackData;
    }[];
    album_mint_configurations: {
      max_token_id: number;
      signature: `0x${string}`;
      signed_token_data: `0x${string}`;
      signed_token_data_json: {
        message: {
          nonce: number;
          tokenIds: number[];
          albumPrice: number;
          fundsRecipient: `0x${string}`;
        };
      };
    }[];
  }[];
}

// TODO - filter this by releaseId list
export const getCRCStateForArtist = async (
  userId: `0x${string}`,
  crcAddress: `0x${string}`,
): Promise<CRCState> => {
  const query = `
query GetCurrentTokenId($userId: String!, $contractAddress: String!) {
  squidward_ {
    cr_token_aggregate(where: {contract_address: {_eq: $contractAddress } } ) {
      aggregate {
        max {
          token_index
        }
      }
    }
  }

  releases(order_by: {updated_at: asc}, where:{ creator_id:{_eq: $userId }}) {
    id
    title
    album_mint_configurations {
      signed_token_data_json
      max_token_id
    }
    tracks {
      track {
        nft_id
        contract_address
        nft_content_hash
        id
        artist_id
        artist_fee
        title
        duration
        price
        slug
        short_url
        ipfs_hash_audio
        arweave_tx_id_artwork
        arweave_tx_id_lossless_audio
        arweave_tx_id_compressed_audio
        arweave_tx_id_metadata
        mime_type
        version
        chain_id
        payout_address
        track_signatures {
          transaction_hash
          signature
          signed_token_data
        }
      }
    }
  }
}
`;

  const data: CRCState = await makeGqlRequest(
    query,
    {
      userId,
      contractAddress: crcAddress,
    },
    {
      isAdmin: true,
    },
  );

  return data;
};
