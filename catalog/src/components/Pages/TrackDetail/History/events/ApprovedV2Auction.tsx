// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Types
import { ApprovedV2AuctionEvent } from "@/types/history";

type ApprovedV2AuctionProps = {
  event: ApprovedV2AuctionEvent;
  getHandle: (address: string) => string;
};

const ApprovedV2Auction = ({ event, getHandle }: ApprovedV2AuctionProps) => {
  const { curator, auctionSplitPercentageUi } = event;
  return (
    <>
      <StyledHandleLink handle={getHandle(curator)} userId={curator} /> accepted
      the split request with a share of {auctionSplitPercentageUi}
    </>
  );
};

export default ApprovedV2Auction;
