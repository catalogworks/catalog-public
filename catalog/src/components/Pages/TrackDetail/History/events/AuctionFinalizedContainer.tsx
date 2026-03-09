// Components
import { Flex, Image, Text } from "theme-ui";
import EventWrapper from "./EventWrapper";
import AuctionBid from "./AuctionBid";

// Hooks
import { ReactNode, useState } from "react";

// Types
import {
  AuctionBidHistoryEvent,
  AuctionBidHistoryMap,
  FinalizedAuctionEvent,
} from "@/types/history";

type AuctionFinalizedContainerProps = {
  event: FinalizedAuctionEvent;
  auctionBidHistory: AuctionBidHistoryMap;
  alt: string;
  icon: string;
  text: ReactNode;
  getHandle: (address: string) => string;
  getUri: (address: string) => string;
};

const getBidCountText = (bids: AuctionBidHistoryEvent[]): string => {
  const count = bids?.length;
  return `${count} ${count > 1 ? "bids" : "bid"}`;
};

const AuctionFinalizedContainer = ({
  event,
  auctionBidHistory,
  alt,
  icon,
  text,
  getHandle,
  getUri,
}: AuctionFinalizedContainerProps) => {
  const { auctionId, date } = event;
  const bidCountText = getBidCountText(auctionBidHistory[auctionId]);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <>
      <Flex
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
          p: [4, 5, 5],
          cursor: "pointer",
          "&:hover": {
            color: "text",
            bg: "surface2",
          },
        }}
        onClick={(e: any) => {
          const isLink = e.target.className.includes("StyledHandleLink");
          setIsOpen(isLink ? isOpen : !isOpen);
        }}
      >
        <EventWrapper
          text={text}
          icon={icon}
          alt={alt}
          date={date}
          styles={{ width: "80%" }}
        />

        <Flex sx={{ flexShrink: 0 }}>
          <Text
            as="div"
            sx={{
              fontSize: [1, 3],
              textAlign: "right",
              width: "100%",
              color: "#BDBDBD",
            }}
          >
            <Flex sx={{ display: ["none", "inline-block"] }}>
              {bidCountText}
            </Flex>
            {isOpen ? (
              <Image
                alt="Collapse"
                sx={{ verticalAlign: "middle", pb: 1, pl: 1 }}
                src="/assets/icons/misc/chevron-up-grey.svg"
              />
            ) : (
              <Image
                alt="Expand"
                sx={{ verticalAlign: "middle", pb: 1, pl: 1 }}
                src="/assets/icons/misc/chevron-down-grey.svg"
              />
            )}
          </Text>
        </Flex>
      </Flex>
      {isOpen && (
        <Flex
          sx={{
            display: `${isOpen ? "block" : "none"}`,
            maxHeight: "500px",
            overflow: "auto",
            background: "#1b1b1b",
            borderTop: `${isOpen ? "1px dashed" : "none"}`,
            borderTopColor: "#454545",
            borderBottom: `${isOpen ? "1px dashed" : "none"}`,
            borderBottomColor: "#454545",
          }}
        >
          {auctionBidHistory[auctionId]?.map(
            (auctionBid: AuctionBidHistoryEvent, i: number) => (
              <AuctionBid
                key={i}
                auctionBid={auctionBid}
                first={i === 0}
                last={i === auctionBidHistory[auctionId].length - 1}
                bidderHandle={getHandle(auctionBid?.bidder)}
                bidderUri={getUri(auctionBid?.bidder)}
              />
            ),
          )}
        </Flex>
      )}
    </>
  );
};

export default AuctionFinalizedContainer;
