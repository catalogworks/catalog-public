import type { SupportedChainId } from "../types/chains";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export interface SignatureData {
  signature: `0x${string}`;
  signed_token_data: `0x${string}`;
  transaction_id?: `0x${string}` | null;
  transaction_hash?: `0x${string}` | null;
}

export interface TrackAndSignatures {
  id: string;
  nft_id: string;
  title: string;
  chain_id: SupportedChainId | null;
  release: {
    id: string;
  }[];
  artist: {
    id: `0x${string}`;
    cr_contracts: {
      contract_address: `0x${string}`;
      chain_id: SupportedChainId;
    }[];
  };
  price: number;
  track_signatures: SignatureData[];
}
interface GetTracksWithSignatures {
  tracks: TrackAndSignatures[];
}

export const getTrackWithSignatures = async (
  trackId: string,
): Promise<TrackAndSignatures | null> => {
  const query = `
    query GetTracksWithSignatures($id: uuid!) {
      tracks(where: {id: {_eq: $id}}) {
        id
        nft_id
        price
        chain_id
        release {
          id
        }
        artist {
          id
          cr_contracts {
            contract_address
            chain_id
          }
        }
        track_signatures {
          signature
          signed_token_data
          transaction_hash
        }
      }
    }
  `;

  const resp: GetTracksWithSignatures = await makeGqlRequest(query, {
    id: trackId,
  });
  return resp.tracks[0] || null;
};
