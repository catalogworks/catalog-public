// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Types
import { CanceledAuctionEvent } from "@/types/history";

type CanceledAuctionProps = {
  event: CanceledAuctionEvent;
  getHandle: (address: string) => string;
};

const CreatedAuction = ({ event, getHandle }: CanceledAuctionProps) => {
  const { canceledBy } = event;

  return (
    <>
      <StyledHandleLink handle={getHandle(canceledBy)} userId={canceledBy} />{" "}
      canceled the auction
    </>
  );
};

export default CreatedAuction;
