// Hooks
import { useMemo } from "react";
import useTokensForPlaylistQuery from "./useTokensForPlaylistQuery";

// Actions
import { playlistTokensFetcher } from "@/actions/fetchers";

// Constants
import { addresses, zoraAddresses } from "@catalogworks/cdk-viem";

// Types
import {
  GetTokensForPlaylistDocument,
  Squidward_Token,
} from "@/types/__generated__/hasura/types";

const usePlaylistTokensFetcher = (contractTokenIds: {
  [key: string]: string[];
}): {
  tokenData: Squidward_Token[];
  loadingTokens: boolean;
  fetchTokensError: Error;
} => {
  const catalogTokenIds =
    contractTokenIds[addresses["mainnet"]["catalog"]] || null;
  const zoraTokenIds =
    contractTokenIds[zoraAddresses["mainnet"]["Media"]] || null;

  const { tokenData: catalogTokenData, error: fetchCatalogError } =
    useTokensForPlaylistQuery(
      GetTokensForPlaylistDocument,
      playlistTokensFetcher,
      catalogTokenIds,
      addresses["mainnet"]["catalog"],
    );

  const { tokenData: zoraTokenData, error: fetchZoraError } =
    useTokensForPlaylistQuery(
      GetTokensForPlaylistDocument,
      playlistTokensFetcher,
      zoraTokenIds,
      zoraAddresses["mainnet"]["Media"],
    );

  const loadingZNFT = zoraTokenIds?.length && !zoraTokenData && !fetchZoraError;
  const loadingCNFT =
    catalogTokenIds?.length && !catalogTokenData && !fetchCatalogError;

  const tokenData = useMemo(() => {
    if (!loadingCNFT && !loadingZNFT) {
      if (zoraTokenData?.token && catalogTokenData?.token) {
        return [...zoraTokenData?.token, ...catalogTokenData?.token];
      } else if (zoraTokenData) {
        return zoraTokenData?.token;
      } else if (catalogTokenData) {
        return catalogTokenData?.token;
      } else {
        return [];
      }
    }
  }, [loadingCNFT, loadingZNFT, zoraTokenData, catalogTokenData]);

  const fetchTokensError = fetchCatalogError || fetchZoraError;

  let fetchError: Error;
  if (fetchTokensError && fetchTokensError instanceof Error) {
    fetchError = fetchTokensError;
  }

  return {
    tokenData: tokenData as Squidward_Token[],
    loadingTokens: loadingCNFT && loadingZNFT,
    fetchTokensError: fetchError,
  };
};

export default usePlaylistTokensFetcher;
