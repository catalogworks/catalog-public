// Components
import {
  Box,
  Button,
  Divider,
  Flex,
  Text,
  Heading,
  Link,
  Message,
} from "theme-ui";
import NextLink from "next/link";
import BackButton from "@/components/buttons/back/BackButton";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import PressRecordModal from "@/components/modals/PressRecordModal";
import DeleteUploadModal from "@/components/modals/DeleteUploadModal";
import ViewSplitModal from "@/components/modals/ViewSplitModal";
import OptOutOfCosignsToggleModal from "@/components/modals/OptOutOfCosignsToggle";
import PlayPauseButtonRefresh from "@/components/PlayPauseButton/PlayPauseButtonRefresh";
import CoverArt from "./CoverArt";
import TokenInfo from "./TokenInfo";
import UploadInfo from "./UploadInfo";
import PressingRecord from "../PressingRecord/PressingRecord";
import OpenSplitButton from "@/components/styled/buttons/OpenSplitButton";
import { StyledUploadHighlight, StyledPlayer } from "./styles";

// Hooks
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { useNetworkSwitch } from "@/hooks/useNetworkSwitch";
import { useContext, useEffect, useState } from "react";
import { useRestoreNFT } from "@/hooks/useRestoreNFT";
import useMusicPlayer from "@/hooks/useMusicPlayer";
import useRecordSplit from "@/hooks/useRecordSplit";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";

// Context
import { ModalContext } from "@/store";

// Constants
import {
  DELETE_UPLOAD_MODAL,
  OPT_OUT_OF_COSIGNS_TOGGLE_MODAL,
  PRESS_RECORD_MODAL,
  VIEW_SPLIT_MODAL,
  WALLET_CONFIRMATION_MODAL,
} from "@/constants/modals";

// Actions
import { deleteUpload } from "@/actions/tracks";
import { checkIfContentHashInRedis, mintCatalogTrack } from "@/actions/catalog";

// Utils
import { makeGqlRequest, querySquidwardForCnft } from "@/utils/services";

import {
  GetCnftByContentHashDocument,
  GetTrackByContentHashDocument,
  type GetTrackByContentHashQuery,
} from "@/types/__generated__/hasura/types";

const UploadDetail = ({ upload, goBack, fetchUploads }) => {
  const [txHash, setTxHash] = useState(null);
  const [track, setTrack] = useState(null);
  const [pressing, setPressing] = useState(false);
  const [contentHashInRedis, setContentHashInRedis] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const [txWaiting, setTxWaiting] = useState(false);
  const { isOpen, modalType, openModal, closeModal } = useContext(ModalContext);
  const {
    artist,
    title,
    royalty_payout_address: royaltyPayoutAddress,
  } = upload;
  const router = useRouter();

  const { address, chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const { split, recipients, recipientAvatars } = useRecordSplit(
    royaltyPayoutAddress,
    address,
  );

  const trackFetcher = async ({ queryKey }) => {
    const [query, contentHash] = queryKey;
    return contentHash ? await makeGqlRequest(query, { contentHash }) : null;
  };

  const cnftFetcher = async ({ queryKey }) => {
    const [query, contentHash] = queryKey;
    return contentHash
      ? await querySquidwardForCnft(query, { contentHash })
      : null;
  };

  const { data: trackData, refetch: refetchTrack } = useQuery(
    [GetTrackByContentHashDocument, upload.content_hash],
    trackFetcher,
    { enabled: !!upload.content_hash },
  );

  const { data: cnftData, refetch: refetchToken } = useQuery(
    [GetCnftByContentHashDocument, upload.content_hash],
    cnftFetcher,
    { enabled: !!upload.content_hash },
  );

  checkIfContentHashInRedis(upload.content_hash)
    .then((res) => setContentHashInRedis(res))
    .catch((err) => console.error(err));

  const {
    success,
    numAttempts,
    error: restoreError,
  } = useRestoreNFT({
    track,
    cnft: cnftData?.squidward_?.cnft?.length
      ? cnftData.squidward_.cnft[0]
      : null,
    refetchToken,
    upload,
    pressing: pressing || contentHashInRedis,
  });
  const { playing, trackLoading, handlePlayPauseToggle } = useMusicPlayer(
    upload,
    [upload],
  );

  const { handleClick } = useNetworkSwitch();

  const handlePress = async () => {
    try {
      openModal(WALLET_CONFIRMATION_MODAL);
      setTxWaiting(true);
      await mintCatalogTrack(
        publicClient,
        walletClient,
        chain.id,
        upload,
        address,
        setTxHash,
        setPressing,
        closeModal,
      );
      router.push(`/${upload.artist.handle}/${upload.short_url}`);
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        setPressing(false);
        setTxWaiting(false);
        return;
      }
      console.error("Error pressing record :(", err);
      if (err?.response?.status === 504) {
        router.push(`/${upload.artist.handle}/${upload.short_url}`);
      } else {
        setPressing(false);
        setTxWaiting(false);
        closeModal();
        if (err?.error?.message) {
          return setError(err.error.message);
        }
        return setError(err.message);
      }
    }
  };

  const handleDeleteClick = async () => {
    setDeleting(true);
    await deleteUpload(upload.id);
    setDeleting(false);
    fetchUploads();
    closeModal();
    goBack();
  };

  useEffect(() => {
    success && refetchTrack();
  }, [success, refetchTrack]);

  useEffect(() => {
    const inputTrackData = trackData as GetTrackByContentHashQuery;
    const track = inputTrackData?.tracks[0];
    track && setTrack(track);
  }, [trackData]);

  useEffect(() => {
    if (success && track?.nft_id) {
      router.push(`/${track.artist.handle}/${track.short_url}`);
    }
  }, [success, track, router]);

  if (pressing) {
    return <PressingRecord txHash={txHash} numAttempts={numAttempts} />;
  }

  return (
    <>
      <Box sx={{ pb: [9, 96], pt: [32, 29] }}>
        <BackButton primaryFunction={goBack} />
        {error && !error.includes("MetaMask Tx Signature") && (
          <Message variant="error" mt={3}>
            {error}
          </Message>
        )}
        {restoreError && (
          <Message variant="error" mt={3}>
            {restoreError}
          </Message>
        )}
        <StyledUploadHighlight>
          <CoverArt
            width={500}
            height={500}
            ipfsHashLossyArtwork={upload.ipfs_hash_lossy_artwork}
            alt={`Cover art for ${artist.name}'s song: ${title}`}
          />
          <StyledPlayer>
            <Flex sx={{ mb: 4, alignItems: "center" }}>
              <PlayPauseButtonRefresh
                playing={playing}
                loading={trackLoading}
                handlePlayPauseToggle={handlePlayPauseToggle}
              />
              <Box
                sx={{ ml: 5, pb: 2, maxWidth: ["100%", "100%", "80%", 500] }}
              >
                <Heading
                  sx={{
                    fontSize: [5, 6],
                    fontWeight: "400",
                    lineHeight: "1.5",
                    overflowWrap: "break-word",
                  }}
                >
                  {title}
                </Heading>
                <NextLink href={`/${artist.handle}`} passHref legacyBehavior>
                  <Link sx={{ letterSpacing: "0.025em", fontSize: [4, 5] }}>
                    {artist.name}
                  </Link>
                </NextLink>
              </Box>
            </Flex>
            {split && (
              <OpenSplitButton
                recipientAvatars={recipientAvatars}
                onClick={() => openModal(VIEW_SPLIT_MODAL)}
                styles={{ mt: 5 }}
              />
            )}
          </StyledPlayer>
        </StyledUploadHighlight>

        <Flex
          sx={{
            flexDirection: ["column", "column", "row"],
            justifyContent: "space-between",
            alignItems: ["flex-start", "flex-start"],
            gap: [5, 5, 7],
          }}
          variant="layouts.sm"
        >
          <TokenInfo upload={upload} />
          <UploadInfo>
            <Flex
              sx={{
                flexDirection: ["column", "row"],
                justifyContent: "space-between",
                alignItems: ["stretch", "center"],
                gap: [4, 5],
              }}
            >
              <Text sx={{ color: "text2" }}>
                This record has not been pressed
              </Text>
              <Button
                variant="primary"
                onClick={() => handleClick(() => openModal(PRESS_RECORD_MODAL))}
                disabled={track || pressing || txWaiting || contentHashInRedis}
                sx={{
                  px: 24,
                  width: "auto",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                Press record
              </Button>
            </Flex>
            <Divider my={4} />
            <StyledActionButton
              onClick={() => {
                openModal(DELETE_UPLOAD_MODAL);
              }}
              actionLoading={deleting}
              disabled={deleting || pressing || txWaiting || contentHashInRedis}
              defaultText="Delete Upload"
              loadingText="Deleting Upload"
              variant="secondarySmall"
              color="red"
              styles={{
                width: "auto",
                alignSelf: "flex-start",
                px: 4,
                fontVariationSettings: `'wght' 500`,
              }}
            />
          </UploadInfo>
        </Flex>
      </Box>
      {isOpen && modalType === VIEW_SPLIT_MODAL && (
        <ViewSplitModal
          recipients={recipients}
          splitId={royaltyPayoutAddress}
        />
      )}
      {isOpen && modalType === PRESS_RECORD_MODAL && (
        <PressRecordModal
          pressRecord={handlePress}
          disabled={pressing || txWaiting}
        />
      )}
      {isOpen && modalType === DELETE_UPLOAD_MODAL && (
        <DeleteUploadModal
          deleteUpload={handleDeleteClick}
          closeModal={closeModal}
        />
      )}
      {modalType === OPT_OUT_OF_COSIGNS_TOGGLE_MODAL && (
        <OptOutOfCosignsToggleModal
          uploadId={upload.id}
          optedOut={upload.opt_out_of_cosigns}
          refetchUploads={fetchUploads}
        />
      )}
    </>
  );
};

export default UploadDetail;
