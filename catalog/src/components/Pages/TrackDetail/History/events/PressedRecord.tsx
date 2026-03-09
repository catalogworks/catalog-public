// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Types
import { TransferEvent } from "@/types/history";

type PressedRecordProps = {
  event: TransferEvent;
  getHandle: (address: string) => string;
};

const PressedRecord = ({ event, getHandle }: PressedRecordProps) => {
  const { newOwner } = event;
  return (
    <>
      <StyledHandleLink handle={getHandle(newOwner)} userId={newOwner} />
      &nbsp;pressed this record
    </>
  );
};

export default PressedRecord;
