// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { CreatedAuctionEvent } from "@/types/history";

type CreatedAuctionProps = {
  event: CreatedAuctionEvent;
  getHandle: (address: string) => string;
};

const CreatedAuction = ({ event, getHandle }: CreatedAuctionProps) => {
  const { curator, currencyAddress, reservePrice, seller } = event;
  const isCurated = curator && curator !== seller;
  const { currency } = useCurrency(currencyAddress);
  const formattedReservePrice = formatAmountWithSymbol(reservePrice, currency);

  return (
    <>
      <StyledHandleLink handle={getHandle(seller)} userId={seller} /> created a
      {isCurated ? " split request" : "n auction"} for {formattedReservePrice}
    </>
  );
};

export default CreatedAuction;
