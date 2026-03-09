// Components
import { Grid, Text } from "theme-ui";
import BidItem from "./BidItem";

// Hooks
import { useAuctions } from "@/hooks/useAuctions";
import { useAccount } from "wagmi";
import { useEffect } from "react";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { Squidward_Token } from "@/types/__generated__/hasura/types";

type BidsProps = {
  token: Partial<Squidward_Token>;
  fetchUserInfoByAddresses: (addresses: string[]) => void;
  getHandle: (address: string) => string;
  getUri: (address: string) => string;
};

const BoldText = (text: string) => (
  <span sx={{ fontVariationSettings: `'wght' 500`, color: "text" }}>
    {text}
  </span>
);

const NoBidsText = (
  userIsSeller: boolean,
  userIsCurator: boolean,
  formattedReservePrice: string,
) => (
  <>
    {userIsSeller || userIsCurator ? (
      <>
        This auction will begin once a bid of {BoldText(formattedReservePrice)}{" "}
        is placed
      </>
    ) : (
      <>
        Place a bid of {BoldText(formattedReservePrice)} to kick off this
        auction
      </>
    )}
  </>
);

const Bids = ({
  token,
  fetchUserInfoByAddresses,
  getHandle,
  getUri,
}: BidsProps) => {
  const { address } = useAccount();
  const {
    auction,
    auctionIsOver,
    bids,
    currency,
    formattedReservePrice,
    userIsCurator,
    userIsSeller,
  } = useAuctions(token, address);
  const { current_bidder } = auction || {};
  const addresses = bids?.map((bid) => bid.bidder.toLowerCase());

  // Get user handles for bids
  useEffect(() => {
    if (addresses?.length) fetchUserInfoByAddresses(addresses);
  }, [addresses, fetchUserInfoByAddresses]);

  const auctionNotLive = !current_bidder && !auctionIsOver;

  return (
    <ul sx={{ m: 0, my: [2, 0], p: 0, flexDirection: "column" }}>
      {auctionNotLive ? (
        <Grid sx={{ placeItems: "center", height: "100px" }}>
          <Text
            as="div"
            sx={{ px: 4, color: "text3", textAlign: ["center", "left"] }}
          >
            {NoBidsText(userIsSeller, userIsCurator, formattedReservePrice)}
          </Text>
        </Grid>
      ) : (
        <>
          {bids?.map((bid) => (
            <BidItem
              key={bid.id}
              bidder={bid.bidder}
              bidderHandle={getHandle(bid.bidder.toLowerCase())}
              bidderPictureUri={getUri(bid.bidder.toLowerCase())}
              blockTimestamp={bid.created_at_timestamp}
              formattedAmount={formatAmountWithSymbol(bid.amount, currency)}
            />
          ))}
        </>
      )}
    </ul>
  );
};

export default Bids;
