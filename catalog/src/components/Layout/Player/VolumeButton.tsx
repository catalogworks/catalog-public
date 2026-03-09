// Components
import { IconButton } from "theme-ui";
import Image from "next/image";

// Hooks
import { useEffect, useState } from "react";

type VolumeButtonProps = {
  volume: number;
  muted: boolean;
  toggleMute: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
};

const VolumeButton = ({
  volume,
  muted,
  toggleMute,
  onMouseEnter,
  onMouseLeave,
}: VolumeButtonProps) => {
  const [src, setSrc] = useState("/assets/icons/music/volume-high.svg");

  useEffect(() => {
    if (muted || !volume) setSrc("/assets/icons/music/volume-mute.svg");
    else if (volume < 0.5) setSrc("/assets/icons/music/volume-low.svg");
    else setSrc("/assets/icons/music/volume-high.svg");
  }, [muted, volume]);

  return (
    <IconButton
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={toggleMute}
      sx={{
        zIndex: "100",
        userSelect: "none",
        cursor: "pointer",
        ml: 2,
        width: 38,
        height: 38,
        padding: 0,
        borderRadius: "sm",
        "&:active": {
          transform: "scale(.925)",
        },
        "&:hover": {
          bg: "iconButtonHoverBg",
        },
      }}
    >
      <Image
        draggable="false"
        width={24}
        height={24}
        src={src}
        alt="Volume button"
      />
    </IconButton>
  );
};

export default VolumeButton;
