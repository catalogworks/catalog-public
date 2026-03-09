// Components
import { AspectRatio, Box, Flex, Link, Text } from "theme-ui";
import NextLink from "next/link";
import Image from "next/legacy/image";
import gradient from "random-gradient";

// Utils
import { getIpfsUri } from "@/utils/ipfs";

// Types
import { Users } from "@/types/__generated__/hasura/types";
type UserItemProps = {
  user: Users;
};

const UserItem = ({ user }: UserItemProps) => {
  const bgGradient = { background: gradient(user.id || "idk") };

  if (user.picture_uri && user.picture_uri.includes("ipfs://")) {
    user.picture_uri = getIpfsUri(user.picture_uri.replace("ipfs://", ""));
  }

  return (
    <NextLink href={`/${user.handle}`} passHref legacyBehavior>
      <Link>
        <Flex
          sx={{
            flexDirection: "column",
            alignItems: "center",
            "&:hover": { opacity: 0.5 },
          }}
        >
          {user.picture_uri ? (
            <AspectRatio
              ratio={1 / 1}
              sx={{
                position: "relative",
                placeItems: "center",
                cursor: "pointer",
                lineHeight: 0,
                mt: "-100%",
                maxWidth: user.picture_uri ? null : "100%",
                maxHeight: user.picture_uri ? null : "100%",
                borderRadius: "round",
                border: "2px solid",
                borderColor: "border1",
              }}
            >
              <Image
                alt={`${user.name}'s profile picture`}
                width={400}
                height={400}
                quality={40}
                objectFit="cover"
                draggable="false"
                src={user.picture_uri}
                sx={{
                  borderRadius: "round",
                }}
              />
            </AspectRatio>
          ) : (
            <Box
              style={bgGradient}
              sx={{
                borderRadius: "round",
                border: "2px solid",
                borderColor: "border1",
                width: "100%",
                pt: "100%",
              }}
            />
          )}
          <Flex sx={{ flexDirection: "column", justifyContent: "center" }}>
            <Text as="div" sx={{ mt: 4, fontSize: 4 }}>
              {user.name}
            </Text>
          </Flex>
        </Flex>
      </Link>
    </NextLink>
  );
};

export default UserItem;
