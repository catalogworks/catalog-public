// Components
import { Box, Image } from "theme-ui";
import styles from "./PlayPause.module.css";

// Hooks
import { useEffect, useState } from "react";

// Types
type PlayPauseProps = {
  playing: boolean;
  loading?: boolean;
  hovering?: boolean;
};

const PlayPause = ({
  playing,
  loading = false,
  hovering = false,
}: PlayPauseProps) => {
  const [icon, setIcon] = useState("/assets/icons/music/play-dark.svg");
  const alt = loading ? "Loading" : playing ? "Pause" : "Play";

  useEffect(() => {
    if (loading)
      setIcon("/assets/icons/music/loading-record-circle-no-outline.svg");
    else if (playing) setIcon("/assets/icons/music/pause-dark.svg");
    else setIcon("/assets/icons/music/play-dark.svg");
  }, [loading, playing]);

  return (
    <Box
      sx={{
        zIndex: 10,
        position: "absolute",
        width: 55,
        height: 55,
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      <Image
        src={icon}
        alt={alt}
        draggable="false"
        className={loading ? styles.rotating : null}
        sx={{
          width: 55,
          height: 55,
          filter: hovering ? "brightness(3)" : "brightness(1)",
        }}
      />
    </Box>
  );
};

export default PlayPause;
