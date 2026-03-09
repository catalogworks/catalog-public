// Components
import InfiniteScroll from "react-infinite-scroll-component";
import RenderRecordsGridSquidward from "./RenderRecordsGrid";

// Hooks
import { useEffect } from "react";
import useHomepageRecordsCreator from "@/hooks/useHomepageRecordsCreator";
import useMixpanelTimeEvent from "@/hooks/useMixpanelTimeEvent";

// Types
import { GetTokensForAllRecordsDocument } from "@/types/__generated__/hasura/types";
import { SortTypes } from "@/types/enums/nav";

// Utils
import { queryIndexer } from "@/utils/queryIndexer";
import { EARLIEST_BLOCK_ORDER_BY, LATEST_BLOCK_ORDER_BY } from "@/utils/hasura";
import { createGridItemRecord } from "@/utils/records";

// Styles
import { FullWidthSpinner } from "../../../styles";
import { HomepageRecordsProps } from "@/types/homepage";

const getAllRecordsOrderBy = (sorting: SortTypes) => {
  switch (sorting) {
    case SortTypes.OLDEST:
      return EARLIEST_BLOCK_ORDER_BY;
    default:
      return LATEST_BLOCK_ORDER_BY;
  }
};

export const allRecordsTokensFetcher = async ({
  queryKey,
}: {
  queryKey: any[];
}) => {
  const [query, sorting, limit, offset] = queryKey;
  const orderBy = getAllRecordsOrderBy(sorting);
  return await queryIndexer(query, { offset, limit, orderBy });
};

const AllRecords = ({
  setParentTracks,
  handleAddTrackToPlaylistClick,
  user,
  sorting,
}: HomepageRecordsProps) => {
  const { records, loadingRecords, hasMore, handleLoadMore, fetchTokensError } =
    useHomepageRecordsCreator({
      sorting,
      createGridItemRecordUtil: createGridItemRecord,
      queryDocument: GetTokensForAllRecordsDocument,
      fetcher: allRecordsTokensFetcher,
    });

  useEffect(() => {
    setParentTracks(() => {
      return records.map((record) => record.track);
    });
  }, [records, setParentTracks]);

  useMixpanelTimeEvent(loadingRecords, "loading records", "all records");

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

export default AllRecords;
