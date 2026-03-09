// Types
import { Dispatch, SetStateAction } from "react";
import { ModalType } from "./enums/modalType";
import { PublicClient, WalletClient } from "viem";
import { ModalDispatch } from "@/types/misc";
import { RecursivePartial } from "./misc";
import { Recipients } from "./splits";
import {
  Squidward_Token,
  Squidward_V1_Offer,
} from "./__generated__/hasura/types";

// ********* RECORDS *********

export type DeleteUploadModalProps = {
  deleteUpload: () => void;
  closeModal: () => void;
  dispatch?: ModalDispatch;
};

// ********* OFFERS *********
export type CreateOfferModalProps = {
  token: Partial<Squidward_Token>;
  ownerHandle: string;
  creatingOffer: boolean;
  refetchToken: () => void;
  setCreatingOffer: Dispatch<SetStateAction<boolean>>;
  dispatch?: ModalDispatch;
  modalState?: any;
};

export type RemoveOfferModalProps = {
  token: Partial<Squidward_Token>;
  removingOffer: boolean;
  setRemovingOffer: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
};

export type AcceptOfferModalProps = {
  token: Partial<Squidward_Token>;
  offer: Squidward_V1_Offer;
  offererHandle: string;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
};

// ********* ASKS *********

export type CreateAskModalProps = {
  token: Partial<Squidward_Token>;
  sellerFundsRecipient: string;
  userId: string;
  creatingAsk: boolean;
  openApproveModuleModal: (modalType: ModalType) => void;
  openTransferHelperModal: (modalType: ModalType) => void;
  setCreatingAsk: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
};

export type UpdateAskModalProps = {
  token: Partial<Squidward_Token>;
  updatingAsk: boolean;
  setUpdatingAsk: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
};

export type RemoveAskModalProps = {
  token: Partial<Squidward_Token>;
  removingAsk: boolean;
  setRemovingAsk: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
};

export type FillAskModalProps = {
  token: Partial<Squidward_Token>;
  sellerHandle: string;
  fillingAsk: boolean;
  setFillingAsk: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  closeModal?: () => void;
  openApproveModuleModal: (modalType: ModalType) => void;
  openTransferHelperModal: (modalType: ModalType) => void;
  dispatch?: ModalDispatch;
  modalState?: any;
};

// ********* AUCTIONS (ALL) *********
export type UpdateAuctionModalProps = {
  token: Partial<Squidward_Token>;
  updatingAuction: boolean;
  setUpdatingAuction: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
};

export type CancelAuctionModalProps = {
  token: Partial<Squidward_Token>;
  cancelingAuction: boolean;
  setCancelingAuction: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
};

export type SettleAuctionModalProps = {
  token: Partial<Squidward_Token>;
  settlingAuction: boolean;
  setSettlingAuction: Dispatch<SetStateAction<boolean>>;
  getHandle: (address: string) => string;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
  modalState?: any;
};

export type CreateBidForAuctionModalProps = {
  token: RecursivePartial<Squidward_Token>;
  creatingBid: boolean;
  setBidding: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
  modalState?: any;
};

// ********* AUCTIONS (V2) *********
export type AcceptSplitRequestModalProps = {
  token: Partial<Squidward_Token>;
  acceptingSplitRequest: boolean;
  setAcceptingSplitRequest: Dispatch<SetStateAction<boolean>>;
  refetchToken: () => void;
  dispatch?: ModalDispatch;
};

// ********* AUCTIONS (V3) *********

export type CreateV3AuctionModalProps = {
  token: Partial<Squidward_Token>;
  sellerFundsRecipient: string;
  userId: string;
  creatingAuction: boolean;
  dispatch?: ModalDispatch;
  refetchToken: () => void;
  setCreatingAuction: Dispatch<SetStateAction<boolean>>;
  openApproveModuleModal: (modalType: ModalType) => void;
  openTransferHelperModal: (modalType: ModalType) => void;
};

// ************** COSIGNS **************
export type OptOutOfCosignsToggleModalProps = {
  trackId?: string;
  uploadId?: string;
  optedOut: boolean;
  dispatch?: ModalDispatch;
  refetchToken?: () => void;
  refetchUploads?: () => void;
};

// ************** SPLITS **************
export type ViewSplitModalProps = {
  recipients: Recipients[];
  splitId: string;
  dispatch?: ModalDispatch;
};

// ********* CONTRACT APPROVALS *********

export type Erc721HelperModalProps = {
  publicClient: PublicClient;
  walletClient: WalletClient;
  chainId: number;
  actionType: ModalType;
  dispatch?: ModalDispatch;
  openModal: (modalType: ModalType) => void;
  isCNFT: boolean;
};

export type ModuleManagerModalProps = {
  publicClient: PublicClient;
  walletClient: WalletClient;
  chainId: number;
  actionType: ModalType;
  dispatch?: ModalDispatch;
  openModal: (modalType: ModalType) => void;
};

// ********* useModal() *********
export type ModalInfo = {
  isOpen: boolean;
  modalType: any;
  actionType: ModalType;
  creatingAuction: boolean;
  setCreatingAuction: Dispatch<SetStateAction<boolean>>;
  updatingAuction: boolean;
  setUpdatingAuction: Dispatch<SetStateAction<boolean>>;
  cancelingAuction: boolean;
  setCancelingAuction: Dispatch<SetStateAction<boolean>>;
  acceptingSplitRequest: boolean;
  setAcceptingSplitRequest: Dispatch<SetStateAction<boolean>>;
  settlingAuction: boolean;
  setSettlingAuction: Dispatch<SetStateAction<boolean>>;
  bidding: boolean;
  setBidding: Dispatch<SetStateAction<boolean>>;
  creatingOffer: boolean;
  setCreatingOffer: Dispatch<SetStateAction<boolean>>;
  removingOffer: boolean;
  setRemovingOffer: Dispatch<SetStateAction<boolean>>;
  creatingAsk: boolean;
  setCreatingAsk: Dispatch<SetStateAction<boolean>>;
  updatingAsk: boolean;
  setUpdatingAsk: Dispatch<SetStateAction<boolean>>;
  removingAsk: boolean;
  setRemovingAsk: Dispatch<SetStateAction<boolean>>;
  fillingAsk: boolean;
  setFillingAsk: Dispatch<SetStateAction<boolean>>;
  offer: Squidward_V1_Offer;
  offererHandle: string;
  actionInProgress: boolean;
  handlePlaceBidClick: () => void;
  handleFillAskClick: () => void;
  handleAddTrackToPlaylistClick: () => void;
  openCreateV3AuctionModal: () => void;
  openUpdateAuctionModal: () => void;
  openCancelAuctionModal: () => void;
  openAcceptSplitRequestModal: () => void;
  handleSettleAuctionClick: () => void;
  handleCreateOfferClick: () => void;
  openCreateAskModal: () => void;
  openUpdateAskModal: () => void;
  openRemoveAskModal: () => void;
  openRemoveOfferModal: () => void;
  openAcceptOfferModal: (
    offer: Squidward_V1_Offer,
    offererHandle: string,
  ) => void;
  openApproveModuleModal: (nextModal: ModalType) => void;
  openTransferHelperModal: (nextModal: ModalType) => void;
  openOptOutOfCosignsToggleModal: () => void;
  openModal: (modalType: ModalType) => void;
};
