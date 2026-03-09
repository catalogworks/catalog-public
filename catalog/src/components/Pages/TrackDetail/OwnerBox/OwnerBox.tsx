// Components
import { Flex, Link, Text } from "theme-ui";
import { useEffect, useState } from "react";
import NextLink from "next/link";

// Hooks
import { useAuctions } from "@/hooks/useAuctions";

// Types
import { Squidward_Token, Users } from "@/types/__generated__/hasura/types";

// Utils
import { getUserByHandleOrId } from "@/utils/api/user";
import { handleFormatter } from "@/utils/users";
import { OwnerBoxAvatar } from "@/components/Avatar/Avatar";

const OwnerBox = ({ token }: { token: Partial<Squidward_Token> }) => {
  const [user, setUser] = useState<Users>(null);
  const { auction } = useAuctions(token);

  const { owner } = token;
  const { seller } = auction || {};
  const ownerOrSellerId = auction ? seller : owner;

  useEffect(() => {
    const userFetcher = async () => {
      setUser(await getUserByHandleOrId(ownerOrSellerId));
    };
    userFetcher();
  }, [ownerOrSellerId]);

  const { handle, picture_uri } = user || {};

  return (
    <>
      {ownerOrSellerId ? (
        <Flex
          sx={{
            variant: "boxes.default",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            height: "56px",
            p: 5,
            mt: 4,
            fontSize: [2, 3],
          }}
        >
          <NextLink
            href={handle ? `/${handle}` : `/id/${ownerOrSellerId}`}
            style={{ textDecoration: "none" }}
          >
            <Link
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              <OwnerBoxAvatar src={picture_uri} size={28} />
              {handleFormatter(handle, ownerOrSellerId)}
            </Link>
          </NextLink>
          <Text
            variant="defaultWithEllipsis"
            sx={{
              fontSize: [2, 3],
            }}
          >
            &nbsp;owns this record
          </Text>
        </Flex>
      ) : (
        "⏳"
      )}
    </>
  );
};

export default OwnerBox;
