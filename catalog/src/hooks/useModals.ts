// Hooks
import { useContext, useMemo, useState } from "react";

// Context
import { ModalContext } from "@/store";

// Types
import { ModalInfo } from "@/types/modals";
import { ModalType } from "@/types/enums/modalType";
import { Squidward_V1_Offer } from "@/types/__generated__/hasura/types";

export const useModal = (authenticated: boolean): ModalInfo => {
  const { isOpen, modalType, openModal } = useContext<any>(ModalContext); // TODO: type modal context

  const [offer, setOffer] = useState<Squidward_V1_Offer>();
  const [offererHandle, setOffererHandle] = useState<string>();
  const [creatingOffer, setCreatingOffer] = useState<boolean>(false);
  const [removingOffer, setRemovingOffer] = useState<boolean>(false);
  const [fillingAsk, setFillingAsk] = useState<boolean>(false);
  const [creatingAsk, setCreatingAsk] = useState<boolean>(false);
  const [updatingAsk, setUpdatingAsk] = useState<boolean>(false);
  const [removingAsk, setRemovingAsk] = useState<boolean>(false);
  const [acceptingSplitRequest, setAcceptingSplitRequest] =
    useState<boolean>(false);
  const [creatingAuction, setCreatingAuction] = useState<boolean>(false);
  const [updatingAuction, setUpdatingAuction] = useState<boolean>(false);
  const [cancelingAuction, setCancelingAuction] = useState<boolean>(false);
  const [settlingAuction, setSettlingAuction] = useState<boolean>(false);
  const [bidding, setBidding] = useState<boolean>(false);
  const [actionType, setActionType] = useState<ModalType>();

  const openCreateAskModal = () => openModal(ModalType.CREATE_ASK);
  const openUpdateAskModal = () => openModal(ModalType.UPDATE_ASK);
  const openCreateV3AuctionModal = () => openModal(ModalType.CREATE_V3_AUCTION);
  const openUpdateAuctionModal = () => openModal(ModalType.UPDATE_AUCTION);
  const openCancelAuctionModal = () => openModal(ModalType.CANCEL_AUCTION);
  const openAcceptSplitRequestModal = () =>
    openModal(ModalType.APPROVE_AUCTION);
  const openRemoveAskModal = () => openModal(ModalType.REMOVE_ASK);
  const openRemoveOfferModal = () => openModal(ModalType.REMOVE_OFFER);
  const openApproveModuleModal = (nextModal: ModalType) => {
    setActionType(nextModal);
    authOpenModal(ModalType.APPROVE_MODULE);
  };
  const openTransferHelperModal = (nextModal: ModalType) => {
    setActionType(nextModal);
    authOpenModal(ModalType.ERC721_HELPER);
  };
  const openAcceptOfferModal = (
    offer: Squidward_V1_Offer,
    offererHandle: string,
  ) => {
    setOffer(offer);
    setOffererHandle(offererHandle);
    openModal(ModalType.ACCEPT_OFFER);
  };
  const openOptOutOfCosignsToggleModal = () => {
    openModal(ModalType.OPT_OUT_OF_COSIGNS_TOGGLE);
  };

  const authOpenModal = (modalType: ModalType) => {
    authenticated ? openModal(modalType) : openModal(ModalType.CONNECT);
  };

  const handleCreateOfferClick = () => authOpenModal(ModalType.CREATE_OFFER);
  const handleFillAskClick = () => authOpenModal(ModalType.FILL_ASK);
  const handleSettleAuctionClick = () =>
    authOpenModal(ModalType.SETTLE_AUCTION);
  const handlePlaceBidClick = () =>
    authOpenModal(ModalType.CREATE_BID_FOR_AUCTION);
  const handleAddTrackToPlaylistClick = () =>
    authOpenModal(ModalType.ADD_TO_PLAYLIST);

  const actionInProgress = useMemo<boolean>(
    () =>
      creatingOffer ||
      removingOffer ||
      creatingAsk ||
      removingAsk ||
      fillingAsk ||
      bidding ||
      creatingAuction ||
      updatingAuction ||
      acceptingSplitRequest ||
      cancelingAuction ||
      settlingAuction,
    [
      bidding,
      creatingOffer,
      removingOffer,
      creatingAsk,
      removingAsk,
      fillingAsk,
      creatingAuction,
      updatingAuction,
      cancelingAuction,
      acceptingSplitRequest,
      settlingAuction,
    ],
  );

  return {
    isOpen,
    modalType,
    actionType,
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
    removingOffer,
    setRemovingOffer,
    creatingAsk,
    setCreatingAsk,
    updatingAsk,
    setUpdatingAsk,
    removingAsk,
    setRemovingAsk,
    fillingAsk,
    setFillingAsk,
    offer,
    offererHandle,
    actionInProgress,
    handlePlaceBidClick,
    handleFillAskClick,
    handleAddTrackToPlaylistClick,
    openCreateV3AuctionModal,
    openUpdateAuctionModal,
    openCancelAuctionModal,
    openAcceptSplitRequestModal,
    handleSettleAuctionClick,
    handleCreateOfferClick,
    openCreateAskModal,
    openUpdateAskModal,
    openRemoveAskModal,
    openRemoveOfferModal,
    openAcceptOfferModal,
    openApproveModuleModal,
    openTransferHelperModal,
    openOptOutOfCosignsToggleModal,
    openModal,
  };
};
