import React from "react";
import { useRouter } from "next/router";

// Styles
import s from "./Player.module.css";

// Components
import { Flex, Text, Image, IconButton, Slider, Grid } from "theme-ui";
import Spinner from "@/components/Spinner";

// Constants
import {
  ZI_MUSIC_PLAYER,
  ZI_PLAYER_BUTTON,
  ZI_VOLUME_SLIDER,
} from "@/constants/zIndex";

// Utils
import { getIpfsUri } from "@/utils/ipfs";

// Types
import { Styles } from "@/types/misc";
import { Tracks } from "@/types/__generated__/hasura/types";

interface StyledPlayerOuterWrapperProps {
  children: React.ReactNode;
  setHoveringPlayer: (hovering: boolean) => void;
  isMobile: boolean;
  isSafari: boolean;
}

export const StyledPlayerOuterWrapper = ({
  children,
  setHoveringPlayer,
  isMobile,
  isSafari,
}: StyledPlayerOuterWrapperProps) => {
  return (
    <Flex
      className={s.playerTransition}
      sx={{
        height: isMobile && !isSafari ? "64px" : "75px",
        width: "100%",
        alignItems: "flex-end",
        position: "fixed",
        zIndex: ZI_MUSIC_PLAYER,
        bottom: 0,
        userSelect: "none",
        pb: isMobile && !isSafari ? 3 : 0,
        bg: isMobile && !isSafari && "surface1",
        borderBottom: isMobile && "1px solid",
        borderColor: isMobile && "surface1",
      }}
      onMouseEnter={() => setHoveringPlayer(true)}
      onMouseLeave={() => setHoveringPlayer(false)}
    >
      {children}
    </Flex>
  );
};

interface StyledPlayerWrapperProps {
  children: React.ReactNode;
  isMobile: boolean;
  isSafari: boolean;
}

export const StyledPlayerWrapper = ({
  children,
  isMobile,
  isSafari,
}: StyledPlayerWrapperProps) => (
  <Flex
    sx={{
      backgroundColor: "surface1",
      justifyContent: "center",
      alignItems: "center",
      height: 50,
      width: "100%",
      position: "relative",
      borderBottom: isMobile && !isSafari && "2px solid",
      borderColor: isMobile && !isSafari && "border2",
    }}
  >
    {children}
  </Flex>
);

function formatTime(timeInSeconds: number): string {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds - minutes * 60);
  return `${minutes.toString().padStart(1, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

export const StyledTimeElapsed = ({
  timeElapsed,
  isScrubbing,
  scrubTimePreview,
}) => {
  const time = isScrubbing ? formatTime(scrubTimePreview) : timeElapsed;
  return (
    <Text
      as="div"
      sx={{
        display: ["none", "block"],
        fontFamily: "Monospace",
        fontSize: 0,
        verticalAlign: "middle",
        alignSelf: "center",
        fontVariantNumeric: "tabular-nums",
        color: "text3",
        fontWeight: 400,
        left: 5,
        position: "absolute",
        userSelect: "none",
      }}
    >
      {time || "0:00"}
    </Text>
  );
};

export const StyledDuration = ({ duration }) => (
  <Text
    as="div"
    sx={{
      display: ["none", "block"],
      fontFamily: "monospace",
      fontSize: 0,
      verticalAlign: "middle",
      alignSelf: "center",
      fontVariantNumeric: "tabular-nums",
      color: "text3",
      fontWeight: 400,
      right: 5,
      position: "absolute",
      userSelect: "none",
    }}
  >
    {duration || "0:00"}
  </Text>
);

export const StyledPlayPauseButton = ({
  disabled,
  onClick,
  loading,
  playing,
}) => (
  <StyledPlayerButton
    disabled={disabled}
    onClick={onClick}
    styles={{
      mr: [2, 0],
      ml: [2, 0],
    }}
  >
    {loading ? (
      <Spinner size={26} />
    ) : (
      <StyledPlayerIcon
        src={`/assets/icons/music/${playing ? "pause" : "play"}.svg`}
        alt={playing ? "Pause" : "Play"}
        size={26}
      />
    )}
  </StyledPlayerButton>
);

type StyledPlayerButtonProps = {
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  styles?: Styles;
};

export const StyledPlayerButton = ({
  disabled,
  onClick,
  children,
  styles = null,
}: StyledPlayerButtonProps) => (
  <IconButton
    disabled={disabled}
    onClick={onClick}
    sx={{
      zIndex: ZI_PLAYER_BUTTON,
      userSelect: "none",
      cursor: "pointer",
      height: 38,
      width: 38,
      flexShrink: 0,
      padding: 0,
      borderRadius: 4,
      transition: "transform 0.1s ease-in-out",
      "&:hover": {
        bg: "iconButtonHoverBg",
      },
      "&:active": {
        transform: "scale(.925)",
      },

      ...styles,
    }}
  >
    {children}
  </IconButton>
);

type StyledPlayerIconProps = {
  src: string;
  size?: number;
  alt: string;
};

export const StyledPlayerIcon = ({
  src,
  size = 14,
  alt,
}: StyledPlayerIconProps) => (
  <Image
    src={src}
    alt={alt}
    width={size}
    height={size}
    draggable="false"
    sx={{ minWidth: 24, minHeight: 24, flexShrink: "0" }}
  />
);

type StyledSkipButtonProps = {
  disabled: boolean;
  onClick: () => void;
  iconSrc: string;
  alt: string;
  styles?: Styles;
};

export const StyledSkipButton = ({
  disabled,
  onClick,
  iconSrc,
  alt,
  styles = { borderRadius: 4 },
}: StyledSkipButtonProps) => (
  <StyledPlayerButton disabled={disabled} onClick={onClick} styles={styles}>
    <StyledPlayerIcon src={iconSrc} alt={alt} />
  </StyledPlayerButton>
);

export const StyledVolumeSlider = ({
  visible,
  onMouseEnter,
  onMouseLeave,
  onChange,
  value,
}) => {
  const percentage = value * 100;
  return (
    <Grid
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      sx={{
        visibility: visible ? "visible" : "hidden",
        position: "absolute",
        placeItems: "center",
        zIndex: ZI_VOLUME_SLIDER,
        bottom: "28px",
        width: "100%",
        left: "50%",
        transform: "translateX(calc(-50% + 8px))",
        py: 3,
      }}
    >
      <Slider
        min={0}
        max={1.0}
        step={0.01}
        value={value}
        onChange={onChange}
        sx={{
          position: "absolute",
          height: "4px",
          width: "90px",
          bottom: "53px",
          borderColor: "transparent",
          transformOrigin: "center",
          MozTransfrom: "rotate(270deg)",
          WebkitTransform: "rotate(270deg)",
          transform: "rotate(270deg)",
          cursor: "grab",
          background: `linear-gradient(
          to right,
          #ABABAB 0%,
          #ABABAB ${percentage}%,
          #333333 ${percentage}%,
          #333333 100%
        )`,
          "&:active": {
            cursor: "grabbing",
          },
        }}
      />
      <Image
        draggable="false"
        src="/assets/icons/music/volume-box-fill.svg"
        alt=""
        sx={{
          userSelect: "none",
        }}
      />
    </Grid>
  );
};

type StyledRepeatButtonProps = {
  onClick: () => void;
  isRepeat: boolean;
};

export const StyledRepeatButton = ({
  onClick,
  isRepeat,
}: StyledRepeatButtonProps) => (
  <StyledPlayerButton
    onClick={onClick}
    styles={{
      ml: 2,
      mr: 2,
    }}
  >
    {isRepeat ? (
      <Image
        draggable="false"
        src="/assets/icons/music/repeat-on.svg"
        sx={{
          minWidth: 26,
          minHeight: 26,
        }}
        alt="Repeat button"
      />
    ) : (
      <Image
        draggable="false"
        src="/assets/icons/music/repeat-off.svg"
        sx={{
          minWidth: 26,
          minHeight: 26,
        }}
        alt="Repeat button"
      />
    )}
  </StyledPlayerButton>
);

export const StyledDivider = () => (
  <div
    sx={{
      height: "100%",
      borderLeft: "2px solid",
      borderColor: "border2",
    }}
  />
);

export const StyledArtistName = ({ artist }) => {
  const { push } = useRouter();
  return (
    <Text
      sx={{
        maxWidth: "100%", // Added this to limit width
        textOverflow: "ellipsis",
        overflow: "hidden",
        whiteSpace: "nowrap",
        fontSize: 0,
        color: "text2",
        lineHeight: "16px",
        verticalAlign: "top",
        font: "body",
        cursor: "pointer",
        "&:hover": {
          opacity: 0.8,
        },
      }}
      onClick={() => push(`/${artist?.handle}`)}
    >
      {artist?.name}
    </Text>
  );
};

export const StyledTrackTitle = ({ title, href, disableHyperlink }) => {
  const { push } = useRouter();
  return (
    <Text
      sx={{
        maxWidth: "100%",
        textOverflow: "ellipsis",
        overflow: "hidden",
        whiteSpace: "nowrap",
        fontSize: 0,
        display: "inline-block",
        fontWeight: 500,
        lineHeight: "16px",
        cursor: "pointer",
        "&:hover": {
          opacity: 0.8,
        },
      }}
      onClick={() => {
        if (disableHyperlink) return;
        push(href);
      }}
    >
      {title}
    </Text>
  );
};

interface StyledTrackInfoProps {
  track: Tracks;
  children: React.ReactNode;
}

export const StyledTrackInfo = ({ track, children }: StyledTrackInfoProps) => {
  const { push, route } = useRouter();
  const { artist, short_url, title } = track;
  const isPressPage = route.endsWith("/press");

  return (
    <Flex
      sx={{
        alignItems: "center",
        justifyContent: "space-between",
        maxWidth: ["auto", "320px", "450px"],
        width: "100%",
        height: "100%",
        px: 2,
      }}
    >
      <Flex
        sx={{
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          src={getIpfsUri(track.ipfs_hash_lossy_artwork)}
          alt={`${title} artwork from ${artist.name}`}
          sx={{
            width: 36,
            height: 36,
            borderRadius: 4,
            flexShrink: 0,
            objectFit: "cover",
            aspectRatio: "1/1",
            mr: 2,
            cursor: "pointer",
          }}
          onClick={() => {
            if (isPressPage) return;
            push(`/${artist.handle}/${short_url}`);
          }}
        />
        <Flex
          sx={{
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "flex-start",
            mr: 2,
            flexShrink: 1,
            height: 36,
            textOverflow: "ellipsis",
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          <StyledArtistName artist={artist} />
          <StyledTrackTitle
            disableHyperlink={isPressPage}
            title={track.title}
            href={`/${artist.handle}/${short_url}`}
          />
        </Flex>
      </Flex>
      <Flex sx={{ flexShrink: 0 }}>{children}</Flex>
    </Flex>
  );
};
