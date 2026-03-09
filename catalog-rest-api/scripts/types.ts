/**
 * Types for split correction scripts
 */

import type { Address } from "viem";
import type { SplitsCreation } from "../src/types/splits";
import type { SupportedChainId } from "../src/types/chains";
import type { CRCState } from "../src/queries/getCurrentTokenIdForCRC";
import type { GetReleaseInfoWithSignaturesResponse } from "../src/types/gql/queries/getReleaseInfo";
import type { prepareTrackTokens } from "../src/utils/engine/setupTrackTokens";

/**
 * Maps from old (broken) userId to new (fixed) userId
 */
export type UserMigration = {
  [userId: Address]: Address;
};

/**
 * Collaborator information
 */
export interface MiniCollaborator {
  id: Address;
  percentage: string;
}

/**
 * Release response structure from GraphQL
 */
export interface ReleaseResponse {
  releases_by_pk: {
    album_id: string | null;
    chain_id: number;
    is_hidden_by_artist: boolean;
    creator: {
      id: string;
      handle: string;
      name: string;
      cr_contracts: {
        chain_id: number;
        contract_address: Address;
      }[];
    };
    title: string;
    splits: SplitsCreation;
    payout_address: Address;
    tracks: {
      track: {
        id: string;
        short_url: string;
        payout_address: Address;
        title: string;
        splits: SplitsCreation;
      };
    }[];
  };
}

/**
 * Release list response structure from GraphQL
 */
export interface ReleasesResponse {
  releases: {
    id: string;
    title: string;
    creator: {
      handle: string;
    };
  }[];
}

export interface PreparedOnchainTransactions {
  releaseId: string;
  crcState: CRCState;
  edits: GetReleaseInfoWithSignaturesResponse["releases_by_pk"]["tracks"];
  trackIdsToSetup: string[];
  trackIdsToEdit: string[];
  existingContractAddress: Address;
  creatorId: Address;
  chainId: SupportedChainId;
  multicalls: `0x${string}`[];
  tracksToSetup: ReturnType<typeof prepareTrackTokens>;
  payoutAddresses: Address[];
}

export enum EntityType {
  TRACK = 1,
  RELEASE = 2,
}
