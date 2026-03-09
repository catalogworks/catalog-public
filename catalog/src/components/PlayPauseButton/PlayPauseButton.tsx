// Components
import { Image } from "theme-ui";
import { StyledPlayPauseButton } from "./styles";
import buttonStyles from "./PlayPauseButton.module.css";

// Hooks
import { useEffect, useState } from "react";

// Types
import { Styles } from "@/types/misc";
type PlayPauseButtonProps = {
  handlePlayPauseToggle: (
    e: React.MouseEvent<HTMLButtonElement | HTMLImageElement>,
  ) => void;
  playing: boolean;
  loading?: boolean;
  hovering?: boolean;
  isOnTrackItem?: boolean;
  isOnUploadItem?: boolean;
  isThisTrack?: boolean;
  styles?: Styles;
};

const PlayPauseButton = ({
  handlePlayPauseToggle,
  playing,
  loading = false,
  hovering = false,
  isOnTrackItem = false,
  isOnUploadItem = false,
  isThisTrack = false,
  styles = {},
}: PlayPauseButtonProps) => {
  const [icon, setIcon] = useState("/assets/icons/music/play-dark-outline.svg");

  const isOnTrackInfo = !isOnTrackItem && !isOnUploadItem;
  const playingOrHovering = playing || hovering;
  const showPlayPauseButton = isOnTrackInfo || playingOrHovering || isThisTrack;
  const size = isOnTrackInfo ? 70 : [60, 80];

  const PlayPauseButtonStyles = {
    zIndex: 10000,
    userSelect: "none",
    width: size,
    height: size,
  };

  useEffect(() => {
    if (loading) setIcon("/assets/icons/music/loading-record-circle.svg");
    else if (playing) setIcon("/assets/icons/music/pause-dark-outline.svg");
    else setIcon("/assets/icons/music/play-dark-outline.svg");
  }, [loading, playing]);

  if (!showPlayPauseButton && !loading) return <></>;
  return (
    <StyledPlayPauseButton
      isOnTrackInfo={isOnTrackInfo}
      loading={loading}
      styles={styles}
    >
      {loading ? (
        <Image
          draggable="false"
          // @ts-ignore
          sx={PlayPauseButtonStyles}
          src={icon}
          className={buttonStyles.rotating}
          alt="Loading song"
        />
      ) : (
        <Image
          draggable="false"
          // @ts-ignore
          sx={PlayPauseButtonStyles}
          src={icon}
          onClick={handlePlayPauseToggle}
          alt={playing ? "Pause" : "Play"}
        />
      )}
    </StyledPlayPauseButton>
  );
};

export default PlayPauseButton;
