// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { FilledAskEvent } from "@/types/history";

type FilledAskProps = {
  event: FilledAskEvent;
  getHandle: (address: string) => string;
};

const FilledAsk = ({ event, getHandle }: FilledAskProps) => {
  const { buyer, currencyAddress, price } = event;
  const { currency } = useCurrency(currencyAddress);
  const formattedPrice = formatAmountWithSymbol(price, currency);
  return (
    <>
      Record sold for&nbsp;
      <span sx={{ fontWeight: "heading" }}>{formattedPrice}</span> to&nbsp;
      <StyledHandleLink handle={getHandle(buyer)} userId={buyer} />
    </>
  );
};

export default FilledAsk;
