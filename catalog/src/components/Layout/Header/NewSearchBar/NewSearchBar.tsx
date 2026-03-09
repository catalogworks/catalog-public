// Components
import { Flex } from "theme-ui";
import { useResponsiveValue } from "@theme-ui/match-media";
import {
  StyledSearchInput,
  StyledLoadingOrEmptyResults,
  StyledMobileSearchFullWidth,
  StyledMobileSearchInput,
  StyledSearchErrorWhileFetching,
} from "./styles";
import SearchResults from "./SearchResults";

// Hooks
import { useEffect, useMemo, useState } from "react";
import { useSearch } from "@/hooks/useSearch";

// Types
import { OrderedResultsType } from "@/types/search";

const NewSearchBar = ({ setShowSearchIcon }) => {
  const [searchVal, setSearchVal] = useState("");
  const [suggestions, setSuggestions] = useState<OrderedResultsType | null>(
    null,
  );
  const [isFullWidth, setIsFullWidth] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const isMobileBreakpoint = useResponsiveValue([true, false]);

  const { isLoading, error, orderedResults } = useSearch(searchVal);
  const noSuggestions = useMemo(() => {
    if (!orderedResults) return false;
    const { records, artists, playlists, users } = orderedResults;
    return (
      (!records || !records.length) &&
      (!artists || !artists.length) &&
      (!playlists || !playlists.length) &&
      (!users || !users.length)
    );
  }, [orderedResults]);

  useEffect(() => {
    if (orderedResults) setSuggestions(orderedResults);
  }, [orderedResults]);

  const loadingResults = useMemo(() => {
    return isLoading && !!searchVal.length;
  }, [isLoading, searchVal]);

  const handleChange = ({ target: { value } }) => {
    setSearchVal(value);
    !value.length && setSuggestions(null);
  };

  const reset = () => {
    setSuggestions(null);
    setSearchVal("");
    isMobileBreakpoint && isFullWidth && setIsFullWidth(false);
  };

  const blur = () => {
    setTimeout(() => {
      setShowSearchIcon(false);
    }, 200);
  };
  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  return (
    <Flex sx={{ width: ["50vw", "100%"] }}>
      {!isMobileBreakpoint && (
        <StyledSearchInput
          value={searchVal}
          onChange={handleChange}
          onFocus={() => setShowSearchIcon(true)}
          onBlur={blur}
        />
      )}
      {isMobileBreakpoint && !isFullWidth && (
        <StyledMobileSearchInput
          value={searchVal}
          onChange={handleChange}
          onFocus={() => setIsFullWidth(true)}
        />
      )}
      {isMobileBreakpoint && isFullWidth && (
        <StyledMobileSearchFullWidth
          value={searchVal}
          onChange={handleChange}
          reset={reset}
        />
      )}
      {suggestions && !loadingResults && !error && (
        <SearchResults suggestions={suggestions} reset={reset} />
      )}
      {((!!noSuggestions && !!searchVal.length) || loadingResults) && (
        <StyledLoadingOrEmptyResults loading={loadingResults} />
      )}
      {error && !!searchVal.length && !loadingResults && (
        <StyledSearchErrorWhileFetching />
      )}
    </Flex>
  );
};

export default NewSearchBar;
