// Components
import { Flex, Text } from "theme-ui";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import Avatar from "@/components/Avatar";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { AuctionBidHistoryEvent } from "@/types/history";

type AuctionBidProps = {
  auctionBid: AuctionBidHistoryEvent;
  first: boolean;
  last: boolean;
  bidderHandle: string;
  bidderUri: string;
};

const BID_TEXT = "Bid placed by ";
const FINAL_BID_TEXT = "Winning bid placed by ";
const INITIAL_BID_TEXT = "Auction kicked off by ";

const AuctionBid = ({
  auctionBid,
  first,
  last,
  bidderHandle,
  bidderUri,
}: AuctionBidProps) => {
  const { bidder, amount, currencyAddress, date } = auctionBid;
  const bidText = first ? FINAL_BID_TEXT : last ? INITIAL_BID_TEXT : BID_TEXT;
  const { currency } = useCurrency(currencyAddress);
  const formattedAmount = formatAmountWithSymbol(amount, currency);

  return (
    <Flex sx={{ my: [2, 0] }}>
      <Flex
        sx={{
          height: ["auto", "100px"],
          width: "100%",
          flexDirection: "row",
          justifyContent: "flex-start",
          alignItems: ["flex-start", "center"],
          pl: [4, 5],
          pr: [4, 6],
          py: 4,
        }}
      >
        <Avatar
          src={bidderUri}
          userId={bidder}
          size={44}
          styles={{ mt: [1, 0] }}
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
              ml: -1,
              flexGrow: 2,
            }}
          >
            <Text as="div" sx={{ color: ["text2", "text"], fontSize: [2, 3] }}>
              {bidText}
              <StyledHandleLink handle={bidderHandle} userId={bidder} />
            </Text>
            <Text as="div" sx={{ color: "text3", fontSize: [1, 2] }}>
              {date}
            </Text>
          </Flex>

          <Text
            as="div"
            sx={{
              fontVariantNumeric: "tabular-nums",
              fontVariationSettings: `'wght' 500`,
              fontSize: [2, 2, 3],
              fontWeight: "500",
              textAlign: "right",
            }}
          >
            {formattedAmount}
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default AuctionBid;
