// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Types
import { TransferEvent } from "@/types/history";

type TransferredRecordProps = {
  event: TransferEvent;
  getHandle: (address: string) => string;
};

const PressedRecord = ({ event, getHandle }: TransferredRecordProps) => {
  const { prevOwner, newOwner } = event;
  return (
    <>
      <StyledHandleLink handle={getHandle(prevOwner)} userId={prevOwner} />
      &nbsp;transferred record to&nbsp;
      <StyledHandleLink handle={getHandle(newOwner)} userId={newOwner} />
    </>
  );
};

export default PressedRecord;
