// Components
import { Flex, Text } from "theme-ui";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import Avatar from "@/components/Avatar";

// Utils
import { formatDate } from "@/utils/date";

type BidItemProps = {
  bidder: string;
  bidderHandle: string;
  bidderPictureUri: string;
  blockTimestamp: string;
  formattedAmount: string;
};

const BidItem = ({
  bidder,
  bidderHandle,
  bidderPictureUri,
  blockTimestamp,
  formattedAmount,
}: BidItemProps) => {
  return (
    <Flex
      sx={{
        height: ["auto", "100px"],
        flexDirection: "row",
        justifyContent: "flex-start",
        alignItems: ["flex-start", "center"],
        pl: [4, 5],
        pr: [4, 6],
        py: 4,
      }}
    >
      <Avatar
        src={bidderPictureUri}
        userId={bidder}
        quality={5}
        styles={{ mt: [1, 0] }}
        size={44}
      />
      <Flex
        sx={{
          flexGrow: 2,
          flexDirection: ["column-reverse", "row"],
          justifyContent: ["flex-start"],
          alignItems: ["flex-start", "center"],
          ml: [4, 5],
        }}
      >
        <Flex
          sx={{
            flexDirection: "column",
            alignItems: "start",
            flexGrow: 5,
          }}
        >
          <Text as="div" sx={{ color: ["text2", "text"], fontSize: [2, 3] }}>
            Bid placed by{" "}
            <StyledHandleLink handle={bidderHandle} userId={bidder} />
          </Text>
          <Text as="div" sx={{ color: "text3", fontSize: [1, 2] }}>
            {formatDate(blockTimestamp, true)}
          </Text>
        </Flex>

        <Text
          as="div"
          sx={{
            flexShrink: 0,
            fontVariantNumeric: "tabular-nums",
            fontVariationSettings: `'wght' 500`,
            borderRadius: "md",
            fontSize: [2, 3, 3],
            fontWeight: "500",
            textAlign: "right",
          }}
        >
          {formattedAmount}
        </Text>
      </Flex>
    </Flex>
  );
};

export default BidItem;
