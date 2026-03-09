// Components
import { Flex } from "theme-ui";
import HistoryItem from "./HistoryItem";
import Spinner from "@/components/Spinner";

// Hooks
import { useMemo } from "react";

// Utils
import { getTokenHistory } from "@/utils/history";

// Types
import { Squidward_Token } from "@/types/__generated__/hasura/types";

type HistoryProps = {
  token: Partial<Squidward_Token>;
  getUri: (address: string) => string;
  getHandle: (address: string) => string;
  fetchUserInfoByAddresses: (addresses: string[]) => void;
};

const History = ({
  token,
  getUri,
  getHandle,
  fetchUserInfoByAddresses,
}: HistoryProps) => {
  const { squidwardHistory, auctionBidMap } = useMemo(
    () => getTokenHistory(token, fetchUserInfoByAddresses),
    [token, fetchUserInfoByAddresses],
  );
  if (!squidwardHistory?.length) {
    return (
      <Flex sx={{ width: "100%", justifyContent: "center" }}>
        <Spinner styles={{ mt: 5 }} />
      </Flex>
    );
  }
  return (
    <>
      {squidwardHistory.map((historyItem, index) => (
        <HistoryItem
          key={index}
          event={historyItem}
          auctionBidHistory={auctionBidMap}
          getHandle={getHandle}
          getUri={getUri}
        />
      ))}
    </>
  );
};

export default History;
