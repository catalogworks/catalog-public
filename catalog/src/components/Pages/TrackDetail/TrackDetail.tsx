// Components
import { Flex, Grid, Message } from "theme-ui";
import BackButton from "@/components/buttons/back/BackButton";
import TrackDetailModals from "./TrackDetailModals";
import BidsAndHistory from "./BidsAndHistory";
import AskInfo from "./AskInfo";
import AuctionInfo from "./AuctionInfo";
import TrackInfo from "./TrackInfo";
import TrackHighlight from "./TrackHighlight";
import { MarketInfoContainer, StyledListingInfoSection } from "./styles";
import UnlistedInfo from "./UnlistedInfo";
import CosignLink from "./CosignLink";
import OwnerBox from "./OwnerBox";

// Context
import { UserContext } from "@/store";

// Constants
import { zoraAddresses } from "@catalogworks/cdk-viem";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

// Utils
import { getCurrentAuction } from "@/utils/auctions";
import { getSellerFundsRecipient, getResaleRoyalty } from "@/utils/records";
import { getCurrentAsk } from "@/utils/asks";
import { getChainId } from "@/utils/misc";

// Hooks
import { useContext, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useUserDetails } from "@/hooks/useUserDetails";
import { useAccount, usePublicClient } from "wagmi";
import { useModal } from "@/hooks/useModals";

// Actions
import { getRoyaltyPayoutAddressFromExistingCatalogToken } from "@/actions/catalog";
import { squidwardTokenFetcher } from "@/actions/fetchers";

// Types
import type { ModalInfo } from "@/types/modals";
import type { UserContextType } from "@/types/store";
import {
  GetTokenDocument,
  type GetTokenQuery,
  type Squidward_Token,
  type Tracks,
} from "@/types/__generated__/hasura/types";

const TrackDetail = ({ track }: { track: Tracks }) => {
  const [{ authenticated }] = useContext<UserContextType>(UserContext);

  const { data: tokenData, error: fetchTokenError } = useQuery(
    track?.nft_id
      ? [GetTokenDocument, track?.contract_address, track?.nft_id]
      : null,
    squidwardTokenFetcher,
    { enabled: !!track?.nft_id },
  );
  const queryClient = useQueryClient();

  const inputToken = tokenData as GetTokenQuery;
  const token = inputToken?.squidward_.token[0] as Partial<Squidward_Token>;
  const showAuctionInfo = !!getCurrentAuction(token);
  const ask = getCurrentAsk(token);

  const modalInfo = useModal(authenticated);
  const { fetchUserInfoByAddresses, getHandle, getUri } = useUserDetails();

  const refetchToken = () => {
    queryClient.invalidateQueries([
      GetTokenDocument,
      track?.contract_address,
      track?.nft_id,
    ]);
  };

  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const [royaltyPayoutAddress, setRoyaltyPayoutAddress] = useState<string>("");

  const sellerFundsRecipient = getSellerFundsRecipient(
    token,
    royaltyPayoutAddress,
  );

  useEffect(() => {
    const checkForRoyaltyPayoutAddress = async () => {
      try {
        const chainId = getChainId(chain?.id);
        const rAddress = await getRoyaltyPayoutAddressFromExistingCatalogToken(
          track.nft_id,
          publicClient,
          chainId,
        );
        setRoyaltyPayoutAddress(rAddress);
      } catch (error) {
        console.error({ error });
      }
    };

    if (track.contract_address !== zoraAddresses.mainnet.Media) {
      checkForRoyaltyPayoutAddress();
    }
  }, [track, publicClient, chain]);

  const {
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
    openAcceptOfferModal,
    openRemoveOfferModal,
    actionInProgress,
    creatingOffer,
    removingOffer,
    bidding,
    creatingAuction,
    updatingAuction,
    cancelingAuction,
    settlingAuction,
    acceptingSplitRequest,
    creatingAsk,
    updatingAsk,
    removingAsk,
    fillingAsk,
  } = useMemo<ModalInfo>(() => modalInfo, [modalInfo]);

  const actionButtonDisabled = !token || actionInProgress;

  const targetChain =
    process.env.NODE_ENV === "development" ? BASE_SEPOLIA : BASE;
  const cosignExists =
    !!track.token[0]?.cosign_tokens?.length &&
    track.token[0]?.cosign_tokens.some((t) => t.chain_id === targetChain);

  return (
    <>
      <BackButton />
      {track?.artist && (
        <>
          <Grid sx={{ pb: [9, 8], pt: 0, mt: 0 }}>
            <TrackHighlight
              track={track}
              royaltyPayoutAddress={royaltyPayoutAddress}
              onAddToPlaylistClick={handleAddTrackToPlaylistClick}
            />
            <Flex
              sx={{
                px: [4, 4, 7],
                width: "100%",
                maxWidth: "1440px",
                gap: [0, 0, 7],
                flexDirection: ["column", "column", "row"],
                justifyContent: "space-between",
                justifySelf: "center",
              }}
            >
              <TrackInfo
                track={track}
                resaleRoyalty={getResaleRoyalty(token)}
              />
              {token && (
                <MarketInfoContainer>
                  <StyledListingInfoSection>
                    {showAuctionInfo ? (
                      <AuctionInfo
                        token={token}
                        bidding={bidding}
                        creatingOffer={creatingOffer}
                        removingOffer={removingOffer}
                        updatingAuction={updatingAuction}
                        cancelingAuction={cancelingAuction}
                        settlingAuction={settlingAuction}
                        acceptingSplitRequest={acceptingSplitRequest}
                        actionButtonDisabled={actionButtonDisabled}
                        openUpdateAuctionModal={openUpdateAuctionModal}
                        openCancelAuctionModal={openCancelAuctionModal}
                        handlePlaceBidClick={handlePlaceBidClick}
                        openAcceptSplitRequestModal={
                          openAcceptSplitRequestModal
                        }
                        handleSettleAuctionClick={handleSettleAuctionClick}
                        handleCreateOfferClick={handleCreateOfferClick}
                        openRemoveOfferModal={openRemoveOfferModal}
                      />
                    ) : ask ? (
                      <AskInfo
                        token={token}
                        actionButtonDisabled={actionButtonDisabled}
                        fillingAsk={fillingAsk}
                        creatingOffer={creatingOffer}
                        removingOffer={removingOffer}
                        updatingAsk={updatingAsk}
                        removingAsk={removingAsk}
                        handleCreateOfferClick={handleCreateOfferClick}
                        openRemoveOfferModal={openRemoveOfferModal}
                        handleFillAskClick={handleFillAskClick}
                        openUpdateAskModal={openUpdateAskModal}
                        openRemoveAskModal={openRemoveAskModal}
                      />
                    ) : (
                      <UnlistedInfo
                        token={token}
                        actionButtonDisabled={actionButtonDisabled}
                        creatingOffer={creatingOffer}
                        removingOffer={removingOffer}
                        creatingAsk={creatingAsk}
                        creatingAuction={creatingAuction}
                        handleCreateOfferClick={handleCreateOfferClick}
                        openRemoveOfferModal={openRemoveOfferModal}
                        handleFillAskClick={handleFillAskClick}
                        openCreateAskModal={openCreateAskModal}
                        openUpdateAskModal={openUpdateAskModal}
                        openCreateV3AuctionModal={openCreateV3AuctionModal}
                        openRemoveAskModal={openRemoveAskModal}
                      />
                    )}
                    <OwnerBox token={token} />
                    {cosignExists && <CosignLink track={track} />}
                  </StyledListingInfoSection>
                  <BidsAndHistory
                    token={token}
                    actionButtonDisabled={actionButtonDisabled}
                    openAcceptOfferModal={openAcceptOfferModal}
                    fetchUserInfoByAddresses={fetchUserInfoByAddresses}
                    getHandle={getHandle}
                    getUri={getUri}
                  />
                </MarketInfoContainer>
              )}
            </Flex>
          </Grid>

          {fetchTokenError && fetchTokenError instanceof Error && (
            <Message variant="error">{fetchTokenError.message}</Message>
          )}

          <TrackDetailModals
            token={token}
            modalInfo={modalInfo}
            v3SellerFundsRecipient={sellerFundsRecipient}
            getHandle={getHandle}
            refetchToken={refetchToken}
          />
        </>
      )}
    </>
  );
};

export default TrackDetail;
