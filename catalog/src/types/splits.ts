// Types
import type { Dispatch, SetStateAction } from "react";
import type { Chain, PublicClient, WalletClient } from "viem";

export type RecipientLite = {
  address: string;
  percentAllocation: number;
};

export interface CreateSplitProps {
  chain: Chain;
  walletClient: WalletClient;
  publicClient: PublicClient;
  recipients: RecipientLite[];
  controller: `0x${string}`;
  splitAddress?: `0x${string}`;
  distributorFeePercent?: number;
  closeSignatureModal: () => void;
  setTxHash: Dispatch<SetStateAction<`0x${string}`>>;
  openModal: Dispatch<SetStateAction<string>>;
}

export type Recipients = {
  address: `0x${string}`;
  percentAllocation: number;
  isController?: boolean;
  handle?: string;
  name?: string;
  avatar?: string;
  type?: string;
};

export type Result = {
  type: "catalog" | "ens" | "address";
  handle?: string;
  name?: string;
  address: string;
  picture_uri?: string;
  id?: string;
  searchValue?: string;
  avatar?: string;
};
