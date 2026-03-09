// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { FinalizedOfferEvent } from "@/types/history";

type FinalizedOfferProps = {
  event: FinalizedOfferEvent;
  getHandle: (address: string) => string;
};

const FinalizedOffer = ({ event, getHandle }: FinalizedOfferProps) => {
  const { amount, currencyAddress, offerer } = event;
  const { currency } = useCurrency(currencyAddress);
  const formattedPrice = formatAmountWithSymbol(amount, currency);
  return (
    <>
      Record sold to{" "}
      <StyledHandleLink handle={getHandle(offerer)} userId={offerer} /> for{" "}
      <span sx={{ fontWeight: "heading" }}>{formattedPrice}</span>
      {/* <StyledHandleLink handle={getHandle(offerer)} userId={offerer} />
      &nbsp;had their offer for&nbsp;
      <span sx={{ fontWeight: 'heading' }}>{formattedPrice}</span> accepted */}
    </>
  );
};

export default FinalizedOffer;
