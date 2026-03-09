// Components
import CreateAskModal from "@/components/modals/markets/asks/CreateAskModal";
import FillAskModal from "@/components/modals/markets/asks/FillAskModal";
import RemoveAskModal from "@/components/modals/markets/asks/RemoveAskModal";
import UpdateAskModal from "@/components/modals/markets/asks/UpdateAskModal";
import AcceptSplitRequestModal from "@/components/modals/markets/auctions/v2/AcceptSplitRequestModal";
import CancelAuctionModal from "@/components/modals/markets/auctions/CancelAuctionModal";
import CreateV3AuctionModal from "@/components/modals/markets/auctions/v3/CreateV3AuctionModal";
import CreateBidForAuctionModal from "@/components/modals/markets/auctions/v2/CreateBidForAuctionModal";
import SettleAuctionModal from "@/components/modals/markets/auctions/v2/SettleAuctionModal";
import UpdateAuctionModal from "@/components/modals/markets/auctions/UpdateAuctionModal.tsx";
import AcceptOfferModal from "@/components/modals/markets/offers/AcceptOfferModal";
import CreateOfferModal from "@/components/modals/markets/offers/CreateOfferModal";
import RemoveOfferModal from "@/components/modals/markets/offers/RemoveOfferModal";
import AddToPlaylistModal from "@/components/modals/playlists/AddToPlaylistModal";
import ModuleManager from "@/components/modals/markets/approvals/ModuleManager";
import Erc721Helper from "@/components/modals/markets/approvals/Erc721Helper";

// Utils
import { getTokenOwner } from "@/utils/records";
import { getIsCnft } from "@/utils/records";

// Hooks
import { useAccount, usePublicClient, useWalletClient } from "wagmi";

// Types
import { ModalType } from "@/types/enums/modalType";
import type { ModalInfo } from "@/types/modals";
import type { Squidward_Token } from "@/types/__generated__/hasura/types";

type TrackDetailModalProps = {
  token: Partial<Squidward_Token>;
  modalInfo: ModalInfo;
  v3SellerFundsRecipient: string;
  getHandle: (address: string) => string;
  refetchToken: () => void;
};

const TrackDetailModals = ({
  token,
  modalInfo,
  v3SellerFundsRecipient,
  getHandle,
  refetchToken,
}: TrackDetailModalProps) => {
  const {
    isOpen,
    modalType,
    creatingAuction,
    setCreatingAuction,
    updatingAuction,
    setUpdatingAuction,
    cancelingAuction,
    setCancelingAuction,
    acceptingSplitRequest,
    setAcceptingSplitRequest,
    settlingAuction,
    setSettlingAuction,
    bidding,
    setBidding,
    creatingOffer,
    setCreatingOffer,
    creatingAsk,
    setCreatingAsk,
    updatingAsk,
    setUpdatingAsk,
    removingAsk,
    setRemovingAsk,
    removingOffer,
    setRemovingOffer,
    fillingAsk,
    setFillingAsk,
    offer,
    offererHandle,
    openApproveModuleModal,
    actionType,
    openModal,
    openTransferHelperModal,
  } = modalInfo;

  const { address, chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const owner = getTokenOwner(token);

  if (!isOpen) {
    return null;
  }
  return (
    <>
      {/********* AUCTIONS *********/}
      {modalType === ModalType.CREATE_V3_AUCTION && (
        <CreateV3AuctionModal
          token={token}
          sellerFundsRecipient={v3SellerFundsRecipient}
          userId={address}
          creatingAuction={creatingAuction}
          refetchToken={refetchToken}
          setCreatingAuction={setCreatingAuction}
          openApproveModuleModal={openApproveModuleModal}
          openTransferHelperModal={openTransferHelperModal}
        />
      )}
      {modalType === ModalType.UPDATE_AUCTION && (
        <UpdateAuctionModal
          token={token}
          updatingAuction={updatingAuction}
          setUpdatingAuction={setUpdatingAuction}
          refetchToken={refetchToken}
        />
      )}
      {modalType === ModalType.CANCEL_AUCTION && (
        <CancelAuctionModal
          token={token}
          cancelingAuction={cancelingAuction}
          setCancelingAuction={setCancelingAuction}
          refetchToken={refetchToken}
        />
      )}
      {modalType === ModalType.APPROVE_AUCTION && (
        <AcceptSplitRequestModal
          token={token}
          acceptingSplitRequest={acceptingSplitRequest}
          setAcceptingSplitRequest={setAcceptingSplitRequest}
          refetchToken={refetchToken}
        />
      )}
      {modalType === ModalType.SETTLE_AUCTION && (
        <SettleAuctionModal
          token={token}
          settlingAuction={settlingAuction}
          setSettlingAuction={setSettlingAuction}
          getHandle={getHandle}
          refetchToken={refetchToken}
        />
      )}
      {modalType === ModalType.CREATE_BID_FOR_AUCTION && (
        <CreateBidForAuctionModal
          token={token}
          creatingBid={bidding}
          setBidding={setBidding}
          refetchToken={refetchToken}
        />
      )}
      {/********* OFFERS *********/}
      {modalType === ModalType.CREATE_OFFER && (
        <CreateOfferModal
          token={token}
          creatingOffer={creatingOffer}
          ownerHandle={getHandle(owner)}
          refetchToken={refetchToken}
          setCreatingOffer={setCreatingOffer}
        />
      )}
      {modalType === ModalType.REMOVE_OFFER && (
        <RemoveOfferModal
          token={token}
          removingOffer={removingOffer}
          setRemovingOffer={setRemovingOffer}
          refetchToken={refetchToken}
        />
      )}
      {modalType === ModalType.ACCEPT_OFFER && (
        <AcceptOfferModal
          token={token}
          offer={offer}
          offererHandle={offererHandle}
          refetchToken={refetchToken}
        />
      )}
      {/********* ASKS *********/}
      {modalType === ModalType.CREATE_ASK && (
        <CreateAskModal
          token={token}
          sellerFundsRecipient={v3SellerFundsRecipient}
          userId={address}
          creatingAsk={creatingAsk}
          setCreatingAsk={setCreatingAsk}
          refetchToken={refetchToken}
          openApproveModuleModal={openApproveModuleModal}
          openTransferHelperModal={openTransferHelperModal}
        />
      )}
      {modalType === ModalType.UPDATE_ASK && (
        <UpdateAskModal
          token={token}
          updatingAsk={updatingAsk}
          setUpdatingAsk={setUpdatingAsk}
          refetchToken={refetchToken}
        />
      )}
      {modalType === ModalType.REMOVE_ASK && (
        <RemoveAskModal
          token={token}
          removingAsk={removingAsk}
          setRemovingAsk={setRemovingAsk}
          refetchToken={refetchToken}
        />
      )}
      {modalType === ModalType.FILL_ASK && (
        <FillAskModal
          token={token}
          sellerHandle={getHandle(owner)}
          fillingAsk={fillingAsk}
          setFillingAsk={setFillingAsk}
          refetchToken={refetchToken}
          openApproveModuleModal={openApproveModuleModal}
          openTransferHelperModal={openTransferHelperModal}
        />
      )}
      {/********* PLAYLIST *********/}
      {modalType === ModalType.ADD_TO_PLAYLIST && (
        <AddToPlaylistModal
          track={token.track}
          userId={address.toLowerCase()}
        />
      )}
      {/********* APPROVALS *********/}
      {modalType === ModalType.APPROVE_MODULE && (
        <ModuleManager
          publicClient={publicClient}
          walletClient={walletClient}
          chainId={chain.id}
          actionType={actionType}
          openModal={openModal}
        />
      )}
      {modalType === ModalType.ERC721_HELPER && (
        <Erc721Helper
          publicClient={publicClient}
          walletClient={walletClient}
          chainId={chain?.id}
          isCNFT={getIsCnft(token)}
          actionType={actionType}
          openModal={openModal}
        />
      )}
    </>
  );
};

export default TrackDetailModals;
