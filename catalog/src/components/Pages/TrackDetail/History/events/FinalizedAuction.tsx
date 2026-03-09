// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { FinalizedAuctionEvent } from "@/types/history";

type FinalizedAuctionProps = {
  event: FinalizedAuctionEvent;
  getHandle: (address: string) => string;
};

const FinalizedAuction = ({ event, getHandle }: FinalizedAuctionProps) => {
  const { currencyAddress, lastBidAmount, winner } = event;
  const { currency } = useCurrency(currencyAddress);
  const formattedWinningBid = formatAmountWithSymbol(lastBidAmount, currency);

  return (
    <>
      <StyledHandleLink handle={getHandle(winner)} userId={winner} /> won the
      auction for {formattedWinningBid}
    </>
  );
};

export default FinalizedAuction;
