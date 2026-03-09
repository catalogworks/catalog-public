// Components
import { Flex } from "theme-ui";
import AuctionFinalizedContainer from "./events/AuctionFinalizedContainer";
import EventWrapper from "./events/EventWrapper";

// Utils
import { getHistoryItemIcon, getHistoryItemText } from "@/utils/history";

// Types
import {
  AuctionBidHistoryMap,
  FinalizedAuctionEvent,
  HistoryItem as HistoryItem_,
} from "@/types/history";
import { HistoryItemType } from "@/types/enums/historyItem";

type HistoryItemProps = {
  event: HistoryItem_;
  auctionBidHistory: AuctionBidHistoryMap;
  getHandle: (address: string) => string;
  getUri: (address: string) => string;
};

const HistoryItem = ({
  event,
  auctionBidHistory,
  getHandle,
  getUri,
}: HistoryItemProps) => {
  const { alt, icon } = getHistoryItemIcon(event.type);
  const text = getHistoryItemText(event, getHandle);
  if (event.type === HistoryItemType.FINALIZED_AUCTION) {
    return (
      <AuctionFinalizedContainer
        event={event as FinalizedAuctionEvent}
        auctionBidHistory={auctionBidHistory}
        alt={alt}
        icon={icon}
        text={text}
        getHandle={getHandle}
        getUri={getUri}
      />
    );
  } else {
    return (
      <Flex
        sx={{
          alignItems: "center",
          p: [4, 5, 5],
        }}
      >
        <EventWrapper text={text} icon={icon} alt={alt} date={event.date} />
      </Flex>
    );
  }
};

export default HistoryItem;
