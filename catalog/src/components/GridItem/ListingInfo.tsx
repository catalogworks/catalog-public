// Components
import AuctionInfo from "./AuctionInfo";
import AskInfo from "./AskInfo";

// Hooks
import { useAuctions } from "@/hooks/useAuctions";

// Utils
import { getCurrentAsk } from "@/utils/asks";

// Constants
import { AUCTION_ACTIVE, V3_AUCTION_CREATED } from "@/constants/squidward";

// Types
import {
  Squidward_Token,
  Squidward_V2_Auction,
  Squidward_V3_Auction,
} from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

const getShowAuctionInfo = (
  auction: RecursivePartial<Squidward_V2_Auction | Squidward_V3_Auction>,
  validStatuses: string[],
  auctionIsOver: boolean,
) =>
  !auction || auctionIsOver ? false : validStatuses.includes(auction.status);

const ListingInfo = ({
  token,
}: {
  token: RecursivePartial<Squidward_Token>;
}) => {
  const ask = getCurrentAsk(token);
  const {
    auction,
    auctionEndingSoon,
    auctionIsOver,
    countdown,
    formattedReservePrice,
    isV3Auction,
  } = useAuctions(token);

  const validStatuses = isV3Auction
    ? [V3_AUCTION_CREATED, AUCTION_ACTIVE]
    : [AUCTION_ACTIVE];
  const showAuctionInfo = getShowAuctionInfo(
    auction,
    validStatuses,
    auctionIsOver,
  );

  if (showAuctionInfo) {
    return (
      <AuctionInfo
        reservePrice={formattedReservePrice}
        countdown={countdown}
        auctionEndingSoon={auctionEndingSoon}
      />
    );
  } else if (ask) {
    return <AskInfo ask={ask} />;
  }
  return null;
};

export default ListingInfo;
