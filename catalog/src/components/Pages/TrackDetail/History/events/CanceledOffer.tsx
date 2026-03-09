// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { CanceledOfferEvent } from "@/types/history";

type CanceledOfferProps = {
  event: CanceledOfferEvent;
  getHandle: (address: string) => string;
};

const CanceledOffer = ({ event, getHandle }: CanceledOfferProps) => {
  const { amount, currencyAddress, offerer } = event;
  const { currency } = useCurrency(currencyAddress);
  const formattedPrice = formatAmountWithSymbol(amount, currency);
  return (
    <>
      <StyledHandleLink handle={getHandle(offerer)} userId={offerer} /> removed
      their <span sx={{ fontWeight: "heading" }}>{formattedPrice}</span> offer
    </>
  );
};

export default CanceledOffer;
