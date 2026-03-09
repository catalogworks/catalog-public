// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Types
import { CanceledAskEvent } from "@/types/history";

type CanceledAskProps = {
  event: CanceledAskEvent;
  getHandle: (address: string) => string;
};

const CanceledAsk = ({ event, getHandle }: CanceledAskProps) => {
  const { seller } = event;
  return (
    <>
      <StyledHandleLink handle={getHandle(seller)} userId={seller} /> removed
      the ask price
    </>
  );
};

export default CanceledAsk;
