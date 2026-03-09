// Components
import {
  StyledDivider,
  StyledDuration,
  StyledPlayPauseButton,
  StyledPlayerOuterWrapper,
  StyledPlayerWrapper,
  StyledRepeatButton,
  StyledSkipButton,
  StyledTimeElapsed,
  StyledTrackInfo,
  StyledVolumeSlider,
} from "./styles";
import { Flex } from "theme-ui";
import ScrubBar from "./ScrubBar";
import AddToPlaylistButton from "./AddToPlaylistButton";
import AddToPlaylistModal from "@/components/modals/playlists/AddToPlaylistModal";
import VolumeButton from "./VolumeButton";
import AddToBookmarksButton from "@/components/buttons/bookmarks/AddToBookmarksButton";

// Hooks
import React, { useContext, useEffect, useState } from "react";
import usePlayerControls from "@/hooks/usePlayerControls";
import usePlayerTracking from "@/hooks/usePlayerTracking";

// Context
import { MusicPlayerContext, UserContext, ModalContext } from "@/store";

// Utils
import { formatTimeSeconds } from "@/utils/player";

// Constants
import { ADD_TO_PLAYLIST_MODAL, CONNECT_MODAL } from "@/constants/modals";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";
import { ModalContextType, UserContextType } from "@/types/store";

const Player = () => {
  const [hoveringVolumeButton, setHoveringVolumeButton] = useState(false);
  const [hoveringVolumeSlider, setHoveringVolumeSlider] = useState(false);
  const [hoveringPlayer, setHoveringPlayer] = useState(false);
  const [addToPlaylistFromPlayer, setAddToPlaylistFromPlayer] = useState(false);
  const [scrubTimePreview, setScrubTimePreview] = useState<string | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [isPlayerInitialised, setIsPlayerInitialised] = useState(false);

  const {
    player,
    nextButtonClick,
    prevButtonClick,
    toggleMute,
    togglePlaying,
    updateTimeElapsed,
    updateVolume,
    isMobile,
    isSafari,
    toggleRepeat,
    scrubValueRef,
  } = useContext(MusicPlayerContext);
  const { duration, muted, timeElapsed, track, volume, playing, loading } =
    player;
  const [userState] = useContext<UserContextType>(UserContext);
  const { authenticated, user } = userState;

  const { openModal, modalType, isOpen } =
    useContext<ModalContextType>(ModalContext);

  const handleVolumeUpdate = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateVolume(e.target.value);
  };
  const openModalWithTrackCheck = (tr: Tracks) => {
    if (authenticated) {
      openModal(ADD_TO_PLAYLIST_MODAL, tr);
    } else {
      openModal(CONNECT_MODAL);
    }
  };
  const handleAddTrackToPlaylistClick = () => {
    setAddToPlaylistFromPlayer(true);
    openModalWithTrackCheck(track);
  };

  // Media controls
  if ("mediaSession" in navigator && !isMobile) {
    navigator.mediaSession.setActionHandler("play", () => togglePlaying());
    navigator.mediaSession.setActionHandler("pause", () => togglePlaying());
    navigator.mediaSession.setActionHandler("previoustrack", () =>
      prevButtonClick(),
    );
    navigator.mediaSession.setActionHandler("nexttrack", () =>
      nextButtonClick(),
    );
    navigator.mediaSession.setActionHandler("seekbackward", () => {
      updateTimeElapsed(timeElapsed - 10);
    });
    navigator.mediaSession.setActionHandler("seekforward", () => {
      updateTimeElapsed(timeElapsed + 10);
    });
  }

  usePlayerControls();
  usePlayerTracking({ track, playing });

  useEffect(() => {
    if (track.id) {
      setIsPlayerInitialised(true);
    }
  }, [track]);

  useEffect(() => {
    if (isScrubbing) {
      document.body.style.cursor = "grabbing";
    } else {
      document.body.style.cursor = "";
    }
  }, [isScrubbing]);

  if (!isPlayerInitialised) return null;
  return (
    <StyledPlayerOuterWrapper
      setHoveringPlayer={setHoveringPlayer}
      isMobile={isMobile}
      isSafari={isSafari}
    >
      <StyledPlayerWrapper isMobile={isMobile} isSafari={isSafari}>
        {isOpen &&
          modalType === ADD_TO_PLAYLIST_MODAL &&
          addToPlaylistFromPlayer && (
            <AddToPlaylistModal
              track={track}
              userId={user?.id}
              resetModalFromPlayer={() => setAddToPlaylistFromPlayer(false)}
            />
          )}
        <ScrubBar
          timeElapsed={timeElapsed}
          duration={duration}
          updateTimeElapsed={updateTimeElapsed}
          hoveringPlayer={hoveringPlayer}
          isMobile={isMobile}
          setScrubTimePreview={setScrubTimePreview}
          isScrubbing={isScrubbing}
          setIsScrubbing={setIsScrubbing}
          scrubValueRef={scrubValueRef}
        />
        <StyledTimeElapsed
          timeElapsed={formatTimeSeconds(timeElapsed)}
          isScrubbing={isScrubbing}
          scrubTimePreview={scrubTimePreview}
        />
        <StyledSkipButton
          disabled={!track?.id}
          onClick={prevButtonClick}
          styles={{
            display: ["none", "flex"],
            pl: 3,
            pr: 1,
            transition: "0.15s",
            borderRadius: "sm",
            "&:hover:enabled": {
              pr: ["auto", 3],
              bg: "iconButtonHoverBg",
            },
          }}
          iconSrc="/assets/icons/music/back.svg"
          alt="Previous song"
        />
        <StyledPlayPauseButton
          disabled={!track?.id || loading}
          onClick={togglePlaying}
          loading={player.loading}
          playing={player.playing}
        />
        <StyledSkipButton
          disabled={!track?.id}
          onClick={nextButtonClick}
          styles={{
            display: ["none", "flex"],
            pl: 1,
            pr: 3,
            transition: "0.15s",
            borderRadius: "sm",
            "&:hover:enabled": {
              pl: ["auto", 3],
              bg: "iconButtonHoverBg",
            },
            mr: 2,
          }}
          iconSrc="/assets/icons/music/forward.svg"
          alt="Next song"
        />
        <StyledDivider />
        <StyledRepeatButton onClick={toggleRepeat} isRepeat={player.repeat} />
        <StyledDivider />
        <StyledTrackInfo track={track}>
          <AddToBookmarksButton trackId={track.id} version="player" />
          <AddToPlaylistButton
            onClick={() => handleAddTrackToPlaylistClick()}
          />
        </StyledTrackInfo>
        {!isMobile && <StyledDivider />}

        <Flex
          sx={{
            position: "relative",
            flexDirection: "column",
            width: 38,
            display: ["none", "flex"],
          }}
        >
          <VolumeButton
            onMouseEnter={() => setHoveringVolumeButton(true)}
            onMouseLeave={() => setHoveringVolumeButton(false)}
            volume={volume}
            muted={muted}
            toggleMute={toggleMute}
          />

          <StyledVolumeSlider
            value={volume}
            visible={hoveringVolumeButton || hoveringVolumeSlider}
            onMouseEnter={() => setHoveringVolumeSlider(true)}
            onMouseLeave={() => setHoveringVolumeSlider(false)}
            onChange={handleVolumeUpdate}
          />
        </Flex>

        <StyledDuration duration={formatTimeSeconds(duration)} />
      </StyledPlayerWrapper>
    </StyledPlayerOuterWrapper>
  );
};

export default Player;
