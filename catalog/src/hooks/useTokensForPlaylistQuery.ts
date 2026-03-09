import { GetTokensForPlaylistQuery } from "@/types/__generated__/hasura/types";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { DocumentNode } from "graphql";

const useTokensForPlaylistQuery = (
  query: DocumentNode,
  fetcher,
  tokenIds: string[],
  tokenContract: string,
) => {
  const data = {
    tokenData: null,
    error: null,
  };
  const {
    data: tokensData,
    error: fetchTokensError,
    isLoading,
  } = useQuery([query, tokenIds, tokenContract], fetcher, {
    enabled: !!tokenIds, // Query only runs when tokenIds is not null or undefined.
  });

  const inputTokensData = tokensData as GetTokensForPlaylistQuery;
  const loading = !inputTokensData && isLoading;
  const error = fetchTokensError;
  const mergedResults = useMemo(() => {
    const reInput = tokensData as GetTokensForPlaylistQuery;
    return loading
      ? null
      : {
          token: [...reInput.squidward_.token],
        };
  }, [tokensData, loading]);
  data.tokenData = mergedResults;
  data.error = error;
  return { tokenData: mergedResults, error };
};

export default useTokensForPlaylistQuery;
