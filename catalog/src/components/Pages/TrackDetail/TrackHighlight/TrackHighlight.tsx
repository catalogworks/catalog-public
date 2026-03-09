// Components
import { Box, Flex } from "theme-ui";
import { StyledTrackHighlight, StyledPlayer, StyledTrackInfo } from "./styles";
import PlayPauseButtonRefresh from "@/components/PlayPauseButton/PlayPauseButtonRefresh";
import AddToPlaylistTextButton from "@/components/styled/buttons/AddToPlaylistTextButton";
import OpenSplitButton from "@/components/styled/buttons/OpenSplitButton";
import AddToBookmarksButton from "@/components/buttons/bookmarks/AddToBookmarksButton";
import ViewSplitModal from "@/components/modals/ViewSplitModal";
import CoverArt from "../CoverArt/CoverArt";

// Context
import { ModalContext } from "@/store";

// Hooks
import { useContext } from "react";
import useMusicPlayer from "@/hooks/useMusicPlayer";
import useRecordSplit from "@/hooks/useRecordSplit";

// Constants
import { VIEW_SPLIT_MODAL } from "@/constants/modals";

// Utils
import { getIpfsUri } from "@/utils/ipfs";

// Types
import type { Tracks } from "@/types/__generated__/hasura/types";

type TrackHighlightsProps = {
  track: Tracks;
  royaltyPayoutAddress: string;
  onAddToPlaylistClick: () => void;
};

const TrackHighlight = ({
  track,
  royaltyPayoutAddress,
  onAddToPlaylistClick,
}: TrackHighlightsProps) => {
  const { isOpen, modalType, openModal } = useContext(ModalContext);
  const { playing, trackLoading, handlePlayPauseToggle } = useMusicPlayer(
    track,
    [track],
  );

  const fontSize = () => (track.title.length < 20 ? [5, 6] : [4, 5]);

  const { title, artist, ipfs_hash_artwork, ipfs_hash_lossy_artwork } = track;

  const { recipients, recipientAvatars } = useRecordSplit(
    royaltyPayoutAddress,
    artist.id,
  );

  const handleOpenSplitModal = () => {
    openModal(VIEW_SPLIT_MODAL);
  };

  return (
    <Box sx={{ bg: "background" }}>
      <StyledTrackHighlight>
        <CoverArt
          imgSrc={getIpfsUri(ipfs_hash_artwork)}
          lossyImgSrc={getIpfsUri(ipfs_hash_lossy_artwork)}
          alt={`Cover art for ${artist.name}'s song: ${title}`}
        />
        <StyledPlayer>
          <Flex sx={{ mb: 6, alignItems: ["flex-start", "center"] }}>
            <PlayPauseButtonRefresh
              styles={{ flexShrink: 0, pt: [1, 0] }}
              playing={playing}
              loading={trackLoading}
              handlePlayPauseToggle={handlePlayPauseToggle}
            />
            <StyledTrackInfo
              fontSize={fontSize}
              title={title}
              artistHandle={artist.handle}
              artistName={artist.name}
            />
          </Flex>
          <Flex
            sx={{
              gap: 2,
              alignItems: "flex-start",
              alignContent: "center",
            }}
          >
            <AddToBookmarksButton trackId={track.id} version="trackDetail" />
            <AddToPlaylistTextButton onClick={() => onAddToPlaylistClick()} />
            {recipients.length > 0 && (
              <OpenSplitButton
                recipientAvatars={recipientAvatars}
                onClick={handleOpenSplitModal}
              />
            )}
          </Flex>
        </StyledPlayer>
      </StyledTrackHighlight>
      {isOpen && modalType === VIEW_SPLIT_MODAL && (
        <ViewSplitModal
          recipients={recipients}
          splitId={royaltyPayoutAddress}
        />
      )}
    </Box>
  );
};

export default TrackHighlight;
