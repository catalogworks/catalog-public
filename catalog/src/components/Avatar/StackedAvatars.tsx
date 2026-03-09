// Components
import Image from "next/legacy/image";
import gradient from "random-gradient";
import { Box, Flex, Grid } from "theme-ui";

export type Avatar = {
  src: string | undefined;
  address: string;
};
type StackedAvatarsProps = {
  avatars: Avatar[];
  size?: number;
};

const StackedAvatars = ({ avatars, size = 44 }: StackedAvatarsProps) => {
  const avatarSize = size ? size : 44;

  return (
    <Flex
      sx={{
        flexShrink: 0,
        justifyContent: "start",
        alignItems: "center",
        mr: avatarSize / 2,
        userSelect: "none",
      }}
    >
      {avatars.map((avatar, index) => {
        const { src, address } = avatar;
        return (
          <Box
            sx={{
              borderRadius: "round",
              minWidth: avatarSize,
              minHeight: avatarSize,
              maxWidth: avatarSize,
              maxHeight: avatarSize,
              zIndex: avatars.length - index,
              mr: -avatarSize / 2,
            }}
            key={index + address}
          >
            {src && (
              <Grid
                sx={{
                  placeItems: "center",
                  borderRadius: "round",
                  border: "1px solid",
                  borderColor: "surface1",
                  userSelect: "none",
                  overflow: "hidden", // This is important to apply borderRadius to the image
                }}
              >
                <Image
                  alt="avatar"
                  src={src}
                  width={avatarSize}
                  height={avatarSize}
                  objectFit="cover"
                  draggable="false"
                />
              </Grid>
            )}
            {!src && (
              <Box
                sx={{
                  borderRadius: "round",
                  border: "1px solid",
                  borderColor: "background",
                  minWidth: avatarSize,
                  minHeight: avatarSize,
                  maxWidth: avatarSize,
                  maxHeight: avatarSize,
                  backgroundImage: gradient(address ?? "0x123"),
                  userSelect: "none",
                }}
              />
            )}
          </Box>
        );
      })}
    </Flex>
  );
};

export default StackedAvatars;
