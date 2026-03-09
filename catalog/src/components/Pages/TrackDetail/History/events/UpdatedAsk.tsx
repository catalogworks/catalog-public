// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { CreatedAskEvent } from "@/types/history";

type UpdatedAskProps = {
  event: CreatedAskEvent;
  getHandle: (address: string) => string;
};

const UpdatedAsk = ({ event, getHandle }: UpdatedAskProps) => {
  const { seller, currencyAddress, price } = event;
  const { currency } = useCurrency(currencyAddress);
  const formattedPrice = formatAmountWithSymbol(price, currency);
  return (
    <>
      <StyledHandleLink handle={getHandle(seller)} userId={seller} /> updated
      the ask price to&nbsp;
      <span sx={{ fontWeight: "heading" }}>{formattedPrice}</span>
    </>
  );
};

export default UpdatedAsk;
