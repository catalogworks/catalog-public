// Components
import { Flex, Image, Link, Text } from "theme-ui";

// Constants
import { CATALOG_RADIO_URL } from "@/constants/links";

// Types
import type { Tracks } from "@/types/__generated__/hasura/types";

type CosignLinkProps = { track: Tracks };

const CosignLink = ({ track: { artist, short_url } }: CosignLinkProps) => {
  return (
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
      <Link
        href={`${CATALOG_RADIO_URL + artist.handle}/${short_url}`}
        target="_blank"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        <Text
          variant="defaultWithEllipsis"
          sx={{
            fontSize: [2, 3],
          }}
        >
          Buy this record
        </Text>
        <Image src="/assets/icons/misc/link-arrow-white.svg" alt="link" />
      </Link>
    </Flex>
  );
};

export default CosignLink;
