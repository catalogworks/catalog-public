import { Box, Flex } from "theme-ui";
import Image from "next/legacy/image";
import gradient from "random-gradient";
import { getIpfsUri } from "@/utils/ipfs";
import { BookmarkTooltip } from "../Tooltips/tooltips";

type AvatarProps = {
  src?: string;
  userId?: string;
  size?: number;
  layout?: "fixed" | "fill" | "intrinsic" | "responsive";
  quality?: number;
  priority?: boolean;
  alt?: string;
  styles?: object;
  userName?: string;
  userHandle?: string;
  useTooltip?: boolean;
};

const avatarImage = ({ size, alt, src, priority, layout, quality }) => (
  <Image
    alt={alt}
    src={src}
    width={size}
    height={size}
    quality={quality}
    priority={priority}
    layout={layout}
    objectFit="cover"
    draggable="false"
    loading="eager"
    sx={{
      minWidth: size,
      minHeight: size,
      maxWidth: size,
      maxHeight: size,
      borderRadius: "round",
      userSelect: "none",
    }}
  />
);

const gradientImage = ({ size, src, userId }) => (
  <Box
    style={{ background: gradient(userId || "idk") }}
    sx={{
      borderRadius: "round",
      border: "1px solid",
      borderColor: "border1",
      minWidth: size,
      minHeight: size,
      maxWidth: size,
      maxHeight: size,
      display: src ? "none" : null,
      userSelect: "none",
    }}
  />
);

const Avatar = ({
  src,
  size = 37,
  layout = "fixed",
  quality = 30,
  priority = false,
  alt = "profile picture",
  styles,
  useTooltip = false,
  userName = null,
  userHandle = null,
  userId = null,
}: AvatarProps) => {
  if (src?.includes("ipfs://")) {
    src = getIpfsUri(src.replace("ipfs://", ""));
  }

  return (
    <>
      <Flex
        data-tooltip-id={useTooltip && `${userId}-tooltip`}
        sx={{
          flexShrink: 0,
          borderRadius: "round",
          border: "1px solid",
          borderColor: "border1",
          ...styles,
        }}
      >
        {src
          ? avatarImage({ size, alt, src, priority, layout, quality })
          : gradientImage({ size, src, userId })}
        {useTooltip && (
          <BookmarkTooltip
            userName={userName}
            userHandle={userHandle}
            userId={`${userId}-tooltip`}
          >
            {src
              ? avatarImage({ size: 70, alt, src, priority, layout, quality })
              : gradientImage({ size: 70, src, userId })}
          </BookmarkTooltip>
        )}
      </Flex>
    </>
  );
};

export const OwnerBoxAvatar = ({
  src,
  size = 37,
  layout = "fixed",
  quality = 30,
  priority = false,
  alt = "profile picture",
  userId = null,
}) => {
  if (src?.includes("ipfs://")) {
    src = getIpfsUri(src.replace("ipfs://", ""));
  }
  return (
    <>
      {src
        ? avatarImage({ size, alt, src, priority, layout, quality })
        : gradientImage({ size, src, userId })}
    </>
  );
};

export default Avatar;
