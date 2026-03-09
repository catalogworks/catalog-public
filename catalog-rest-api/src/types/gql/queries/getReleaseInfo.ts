import type { SignatureData } from "../../../queries/getTrackDataForId";
import type { SupportedChainId } from "../../chains";

export interface GetReleaseInfoResponse {
  releases_by_pk: {
    title: string;
    chain_id: SupportedChainId;
    short_url: string;
    private_url: string;
    creator_id: `0x${string}`;
    album_id: string | null;
    price: number;
    is_hidden_by_artist: boolean;

    tracks: {
      track: {
        id: string;
        nft_id: string | null;
        short_url: string;
        slug: string;
        title: string;
        track_signatures: {
          transaction_hash: `0x${string}` | null;
        }[];
      };
    }[];
  };
}

export interface GetReleaseInfoWithSignaturesResponse {
  squidward_: {
    cr_token_aggregate: {
      aggregate: {
        max: {
          token_index: number | null;
        };
      };
    };
  };
  releases_by_pk: {
    title: string;
    short_url: string;
    creator_id: `0x${string}`;
    chain_id: SupportedChainId;
    album_id: string | null;
    price: number;
    payout_address: `0x${string}`;
    is_hidden_by_artist: boolean;
    tracks: {
      track: {
        id: string;
        nft_id: string | null;
        track_signatures: SignatureData[];
      };
    }[];
  };
}
