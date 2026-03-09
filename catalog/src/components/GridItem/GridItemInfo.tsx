// Components
import { Box, Flex, Link } from "theme-ui";
import { StyledGridItemTitle } from "./styles";
import ListingInfo from "./ListingInfo";
import NextLink from "next/link";

// Types
import { Squidward_Token, Users } from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

type GridItemInfoProps = {
  title: string;
  titleLink: string;
  user: RecursivePartial<Users>;
  hasCurrentListing: boolean;
  token: RecursivePartial<Squidward_Token>;
};

const GridItemInfo = ({
  title,
  titleLink,
  user,
  hasCurrentListing,
  token,
}: GridItemInfoProps) => {
  return (
    <Flex sx={{ pt: 4, pb: 3, width: "100%" }}>
      <Box
        sx={{
          textOverflow: "ellipsis",
          display: "inline-block",
          width: "100%",
        }}
      >
        <Flex sx={{ justifyContent: "space-between", alignItems: "center" }}>
          <NextLink scroll={false} href={titleLink} passHref legacyBehavior>
            <Link>
              <StyledGridItemTitle title={title} />
            </Link>
          </NextLink>
          {hasCurrentListing && <ListingInfo token={token} />}
        </Flex>

        <NextLink
          scroll={false}
          href={`/${user.handle}`}
          passHref
          legacyBehavior
        >
          <Link
            sx={{
              fontSize: ["16px", "16px"],
              fontFamily: "heading",
              fontWeight: "100",
              color: "text3",
            }}
          >
            {user.name}
          </Link>
        </NextLink>
      </Box>
    </Flex>
  );
};

export default GridItemInfo;
