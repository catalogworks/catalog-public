// Components
import InfiniteScroll from "react-infinite-scroll-component";
import RenderRecordsGridSquidward from "./RenderRecordsGrid";

// Hooks
import { useEffect } from "react";
import useHomepageRecordsCreator from "@/hooks/useHomepageRecordsCreator";

// Types
import { SortTypes } from "@/types/enums/nav";
import { GetTokensForBuyNowDocument } from "@/types/__generated__/hasura/types";

// Utils
import { queryIndexer } from "@/utils/queryIndexer";
import { createGridItemRecordBuyNow } from "@/utils/records";
import { EARLIEST_BLOCK_ORDER_BY, LATEST_BLOCK_ORDER_BY } from "@/utils/hasura";

// Styles
import { FullWidthSpinner } from "../../../styles";
import useMixpanelTimeEvent from "@/hooks/useMixpanelTimeEvent";
import { HomepageRecordsProps } from "@/types/homepage";

const getBuyNowOrderBy = (sorting: SortTypes) => {
  switch (sorting) {
    case SortTypes.OLDEST:
      return EARLIEST_BLOCK_ORDER_BY;
    default:
      return LATEST_BLOCK_ORDER_BY;
  }
};

export const buyNowTokensFetcher = async ({
  queryKey,
}: {
  queryKey: any[];
}) => {
  const [query, sorting, limit, offset] = queryKey;
  const orderBy = getBuyNowOrderBy(sorting);
  return await queryIndexer(query, { offset, limit, orderBy });
};

const BuyNow = ({
  setParentTracks,
  handleAddTrackToPlaylistClick,
  user,
  sorting,
}: HomepageRecordsProps) => {
  const { records, loadingRecords, hasMore, handleLoadMore, fetchTokensError } =
    useHomepageRecordsCreator({
      sorting,
      createGridItemRecordUtil: createGridItemRecordBuyNow,
      queryDocument: GetTokensForBuyNowDocument,
      fetcher: buyNowTokensFetcher,
    });

  useEffect(() => {
    setParentTracks(() => {
      return records.map((record) => record.track);
    });
  }, [records, setParentTracks]);

  useMixpanelTimeEvent(loadingRecords, "loading records", "asks");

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
        <RenderRecordsGridSquidward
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

export default BuyNow;
