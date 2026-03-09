// Hooks
import { useEffect, useState, useCallback } from "react";

// Utils
import { formatCountdown } from "@/utils/date";
import {
  getAuctionTimeLeft,
  checkAuctionOver,
  checkAuctionEndingSoon,
} from "@/utils/auctions";

// Constants
const TICK_LENGTH = 1000; // 1 second

const useAuctionCountdown = (
  expectedEndTimestamp: string,
): {
  countdown: string;
  auctionEndingSoon: boolean;
  auctionIsOver: boolean;
} => {
  const [countdown, setCountdown] = useState<string>(null);
  const auctionEndingSoon = checkAuctionEndingSoon(expectedEndTimestamp);
  const auctionIsOver = checkAuctionOver(expectedEndTimestamp);

  const updateCountdown = useCallback(() => {
    if (auctionIsOver) {
      setCountdown(null);
    } else {
      const timeLeft = getAuctionTimeLeft(expectedEndTimestamp);
      setCountdown(formatCountdown(timeLeft));
    }
  }, [auctionIsOver, expectedEndTimestamp]);

  useEffect(() => {
    if (expectedEndTimestamp && !auctionIsOver) {
      updateCountdown();
      const interval = setInterval(updateCountdown, TICK_LENGTH);
      return () => clearInterval(interval);
    }
  }, [expectedEndTimestamp, auctionIsOver, updateCountdown]);

  return { countdown, auctionEndingSoon, auctionIsOver };
};

export default useAuctionCountdown;
