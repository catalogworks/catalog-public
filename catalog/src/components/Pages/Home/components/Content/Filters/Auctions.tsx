// Components
import InfiniteScroll from "react-infinite-scroll-component";
import RenderRecordsGrid from "./RenderRecordsGrid";

// Hooks
import { useEffect } from "react";
import useMixpanelTimeEvent from "@/hooks/useMixpanelTimeEvent";
import useHomepageRecordsCreator from "@/hooks/useHomepageRecordsCreator";

// Utils
import { queryIndexer } from "@/utils/queryIndexer";
import { createGridItemRecord } from "@/utils/records";
import {
  EARLIEST_ORDER_BY_AUCTIONS,
  LATEST_ORDER_BY_AUCTIONS,
} from "@/utils/hasura";

// Styles
import { FullWidthSpinner } from "../../../styles";

// Types
import { GetTokensForAuctionsDocument } from "@/types/__generated__/hasura/types";
import { HomepageRecordsProps } from "@/types/homepage";
import { SortTypes } from "@/types/enums/nav";

const getAuctionOrderBy = (sorting: SortTypes) => {
  switch (sorting) {
    case SortTypes.OLDEST:
      return EARLIEST_ORDER_BY_AUCTIONS;
    default:
      return LATEST_ORDER_BY_AUCTIONS;
  }
};

export const auctionTokensFetcher = async ({
  queryKey,
}: {
  queryKey: any[];
}) => {
  const [query, sorting, limit, offset] = queryKey;
  const orderBy = getAuctionOrderBy(sorting);
  return await queryIndexer(query, { offset, limit, orderBy });
};

const Auctions = ({
  setParentTracks,
  handleAddTrackToPlaylistClick,
  user,
  sorting,
}: HomepageRecordsProps) => {
  const { records, loadingRecords, hasMore, handleLoadMore, fetchTokensError } =
    useHomepageRecordsCreator({
      sorting,
      createGridItemRecordUtil: createGridItemRecord,
      queryDocument: GetTokensForAuctionsDocument,
      fetcher: auctionTokensFetcher,
    });

  useEffect(() => {
    setParentTracks(() => {
      return records.map((record) => record.track);
    });
  }, [records, setParentTracks]);

  useMixpanelTimeEvent(loadingRecords, "loading records", "auctions");

  if (!records.length) {
    return FullWidthSpinner;
  } else {
    return (
      <InfiniteScroll
        dataLength={records.length}
        next={handleLoadMore}
        hasMore={hasMore}
        loader={FullWidthSpinner}
      >
        <RenderRecordsGrid
          records={records}
          user={user}
          fetchTracksError={null}
          fetchNftsError={fetchTokensError}
          handleAddTrackToPlaylistClick={handleAddTrackToPlaylistClick}
        />
      </InfiniteScroll>
    );
  }
};

export default Auctions;
