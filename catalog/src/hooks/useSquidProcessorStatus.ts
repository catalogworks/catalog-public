import { useQuery } from "@tanstack/react-query";

export interface BlockStatus {
  height: number;
}

export interface HotBlock extends BlockStatus {
  hash: string;
}

export interface SubsquidStatusData {
  zorav1_status: BlockStatus[];
  zorav1_hot_block: HotBlock[];
  zorav2_status: BlockStatus[];
  zorav2_hot_block: HotBlock[];
  zorav3_status: BlockStatus[];
  zorav3_hot_block: HotBlock[];
  zorav3auctions_status: BlockStatus[];
  zorav3auctions_hot_block: HotBlock[];
  catalog_status: BlockStatus[];
  catalog_hot_block: HotBlock[];
  tokens_status: BlockStatus[];
  tokens_hot_block: HotBlock[];
}

interface IndexerItem {
  name: string;
  data: BlockStatus[];
  hot: HotBlock[];
  id: number;
}

const fetchStatusFromAPI = async (): Promise<IndexerItem[]> => {
  const response = await fetch("/api/getSquidStatus", {
    cache: "no-store",
    next: { revalidate: 0 },
  });
  if (!response.ok) {
    throw new Error("Failed to fetch from API");
  }
  const responseJson = await response.json();
  return responseJson as IndexerItem[];
};

const indexerIsOk = (
  indexer: IndexerItem,
  highestBlockHeightCold: number,
  highestBlockHeightHot: number,
): boolean => {
  const isOk =
    indexer.data[0].height >= highestBlockHeightCold - 10 &&
    indexer.hot[0].height >= highestBlockHeightHot - 10;

  return isOk;
};

const reshapeStatusData = (indexers: IndexerItem[]) => {
  const statusData = {
    zorav1: null,
    zorav2: null,
    zorav3: null,
    zorav3auctions: null,
    catalog: null,
    tokens: null,
  };
  if (!indexers?.length) return statusData;

  const highestBlockHeightCold = Math.max(
    ...indexers.map((indexer) => indexer.data[0].height),
  );

  const highestBlockHeightHot = Math.max(
    ...indexers.map((indexer) => indexer.hot[0].height),
  );

  indexers?.forEach(
    (item: IndexerItem) =>
      (statusData[item.name] = {
        ...item,
        isOk: indexerIsOk(item, highestBlockHeightCold, highestBlockHeightHot),
      }),
  );

  return statusData;
};

// this only works for the deployed subquids — not for local development
const useSquidProcessorStatus = (squidName: string): boolean => {
  const res = useQuery<IndexerItem[]>(["getstatuses"], fetchStatusFromAPI, {
    refetchInterval: 5000,
  });

  const data = reshapeStatusData(res?.data);
  const showSquidWarning = (name: string) =>
    !res.isLoading && !res.isError && !data[name]?.isOk;

  return showSquidWarning(squidName);
};

export default useSquidProcessorStatus;
