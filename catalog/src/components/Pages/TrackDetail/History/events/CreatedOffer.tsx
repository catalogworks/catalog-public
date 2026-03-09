// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";
import { formatEther } from "viem";

// Types
import { CreatedOfferEvent } from "@/types/history";

type CreatedOfferProps = {
  event: CreatedOfferEvent;
  getHandle: (address: string) => string;
};

const CreatedOffer = ({ event, getHandle }: CreatedOfferProps) => {
  const { amount, currencyAddress, offerer, slice } = event;
  const { currency } = useCurrency(currencyAddress);
  const formattedPrice = formatAmountWithSymbol(amount, currency);
  return (
    <>
      <StyledHandleLink handle={getHandle(offerer)} userId={offerer} /> created
      an offer for <span sx={{ fontWeight: "heading" }}>{formattedPrice}</span>
      {slice ? ` with a ${Number(formatEther(slice))}% slice` : ""}
    </>
  );
};

export default CreatedOffer;
