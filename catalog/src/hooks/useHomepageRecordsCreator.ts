// Hooks
import { useEffect, useState } from "react";
import usePagination from "./usePagination";
import usePrevious from "./usePrevious";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// Types
import { SortTypes } from "@/types/enums/nav";
import { Squidward_Token } from "@/types/__generated__/hasura/types";
import { GridItemRecord } from "@/types/record";
import { HomepageQueryDocument, HomepageTokensQuery } from "@/types/homepage";
import { RecursivePartial } from "@/types/misc";

// Utils
import { isEqual } from "lodash";
import { allRecordsTokensFetcher } from "@/components/Pages/Home/components/Content/Filters/AllRecords";
import { auctionTokensFetcher } from "@/components/Pages/Home/components/Content/Filters/Auctions";
import { buyNowTokensFetcher } from "@/components/Pages/Home/components/Content/Filters/BuyNow";

type UseRecordsCreatorProps = {
  sorting: SortTypes;
  createGridItemRecordUtil: (
    tokens: RecursivePartial<Squidward_Token>[]
  ) => GridItemRecord[];
  queryDocument: HomepageQueryDocument;
  fetcher:
    | typeof allRecordsTokensFetcher
    | typeof auctionTokensFetcher
    | typeof buyNowTokensFetcher;
};

const useHomepageRecordsCreator = ({
  sorting,
  createGridItemRecordUtil,
  queryDocument,
  fetcher,
}: UseRecordsCreatorProps) => {
  const { handleLoadMore, limit, offset, setPage, setOffset } = usePagination();
  const [records, setRecords] = useState<GridItemRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState<boolean>(true);
  const [nextPageRecords, setNextPageRecords] = useState<GridItemRecord[]>([]);
  const prevNextPageRecords = usePrevious(nextPageRecords);
  const { data: tokenData, error: fetchTokensError } = useQuery(
    [queryDocument, sorting, limit, offset],
    fetcher
  );

  const queryClient = useQueryClient();

  const inputTokenData = tokenData as HomepageTokensQuery;
  const tokenDataLength = inputTokenData?.squidward_?.token?.length;
  const loadingTokens = !tokenData && !fetchTokensError;
  const hasMore = loadingTokens || tokenDataLength === limit;

  let returnError: Error;
  useEffect(() => {
    if (fetchTokensError && fetchTokensError instanceof Error) {
      console.error(fetchTokensError);
      returnError = fetchTokensError;
    } else if (tokenDataLength > 0) {
      const inputTokenData = tokenData as HomepageTokensQuery;
      const createdGridItemRecords = createGridItemRecordUtil(
        inputTokenData?.squidward_.token
      );
      const filteredResults = createdGridItemRecords.filter(
        (x) => !x.track.chain_id
      );

      // if every result in this page has chain_id != null (i.e. test data )
      // then we need to load the next page
      if (filteredResults.length === 0) {
        handleLoadMore();
      } else {
        setNextPageRecords(filteredResults);
      }
    }
  }, [
    tokenData,
    fetchTokensError,
    tokenDataLength,
    createGridItemRecordUtil,
    offset
  ]);

  useEffect(() => {
    if (!isEqual(prevNextPageRecords, nextPageRecords)) {
      setRecords([...records, ...nextPageRecords]);
    }
    setLoadingRecords(false);
  }, [records, nextPageRecords, prevNextPageRecords]);

  // reset records & pagination when sorting option changes
  useEffect(() => {
    return () => {
      setPage(0);
      setOffset(0);
      setNextPageRecords([]);
      setRecords([]);
      setLoadingRecords(true);
      queryClient.invalidateQueries([queryDocument, sorting, limit, offset]);
    };
  }, [setOffset, setPage, sorting]);

  return {
    records,
    loadingRecords,
    hasMore,
    handleLoadMore,
    fetchTokensError: returnError
  };
};

export default useHomepageRecordsCreator;
