import { Box, Image } from "theme-ui";
import { useEffect, useState } from "react";

import styles from "./PlayPause.module.css";

const PlayPause = ({ playing, loading = false, hovering = false }) => {
  const [icon, setIcon] = useState("/assets/icons/music/play-dark.svg");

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
      {loading ? (
        <Image
          src={icon}
          draggable="false"
          className={styles.rotating}
          alt="loading"
          sx={{
            width: 55,
            height: 55,
            filter: hovering ? "brightness(3)" : "brightness(1)",
          }}
        />
      ) : (
        <Image
          src={icon}
          draggable="false"
          alt="play/pause"
          sx={{
            width: 55,
            height: 55,
            filter: hovering ? "brightness(3)" : "brightness(1)",
          }}
        />
      )}
    </Box>
  );
};

export default PlayPause;
