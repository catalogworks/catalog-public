// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Hooks
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Types
import { UpdatedAuctionEvent } from "@/types/history";

type UpdatedAuctionProps = {
  event: UpdatedAuctionEvent;
  getHandle: (address: string) => string;
};

const UpdatedAuction = ({ event, getHandle }: UpdatedAuctionProps) => {
  const { currencyAddress, reservePrice, updatedBy } = event;
  const { currency } = useCurrency(currencyAddress);
  const formattedReservePrice = formatAmountWithSymbol(reservePrice, currency);

  return (
    <>
      <StyledHandleLink handle={getHandle(updatedBy)} userId={updatedBy} />{" "}
      updated the reserve to {formattedReservePrice}
    </>
  );
};

export default UpdatedAuction;
