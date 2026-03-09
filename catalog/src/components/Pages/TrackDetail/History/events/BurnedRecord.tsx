// Components
import StyledHandleLink from "@/components/styled/links/HandleLink";

// Types
import { TransferEvent } from "@/types/history";

type BurnedRecordProps = {
  event: TransferEvent;
  getHandle: (address: string) => string;
};

const BurnedRecord = ({ event, getHandle }: BurnedRecordProps) => {
  const { prevOwner } = event;
  return (
    <>
      <StyledHandleLink handle={getHandle(prevOwner)} userId={prevOwner} />
      &nbsp;burned this record
    </>
  );
};

export default BurnedRecord;
