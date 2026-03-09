// Hooks
import { useRef } from "react";
import useCloseDropdown from "@/hooks/useCloseDropdown";
import useArrowKeys from "@/hooks/useArrowKeys";

// Components
import { Flex } from "theme-ui";
import RecordsResults from "./RecordsResults";
import ArtistsResults from "./ArtistsResults";
import PlaylistsResults from "./PlaylistsResults";
import UsersResults from "./UsersResults";

// Utils
import { findCurrentSearchResult } from "@/utils/search";

// Types
import { OrderedResultsType } from "@/types/search";

interface SearchResultsProps {
  suggestions: OrderedResultsType;
  reset: () => void;
}

const SearchResults = ({ suggestions, reset }: SearchResultsProps) => {
  const { records, artists, playlists, users } = suggestions;

  const totalResults = [...records, ...artists, ...playlists, ...users].length;

  const resultsRef = useRef<HTMLElement>(null);
  useCloseDropdown(resultsRef, reset);

  const { currentIndex } = useArrowKeys({
    ref: resultsRef,
    totalResults: totalResults,
    resetFunction: reset,
  });

  const { currentCategory, itemIndexWithinCategory } = findCurrentSearchResult(
    records,
    artists,
    playlists,
    users,
    currentIndex,
  );
  return (
    <Flex
      ref={resultsRef}
      tabIndex={0}
      sx={{
        variant: "boxes.dropdown",
        position: "absolute",
        top: 50,
        left: 0,
        minWidth: ["100%", "100%", "50dvw"],
        maxWidth: ["100%", "100%", "50dvw"],
        maxHeight: ["calc(100dvh - 50px)", "calc(100dvh - 100px)"],
        overflow: "auto",
        borderRadius: 0,
        border: "none",
      }}
    >
      {records.length > 0 && (
        <RecordsResults
          records={records}
          reset={reset}
          currentCategory={currentCategory}
          itemIndexWithinCategory={itemIndexWithinCategory}
        />
      )}
      {artists.length > 0 && (
        <ArtistsResults
          artists={artists}
          reset={reset}
          currentCategory={currentCategory}
          itemIndexWithinCategory={itemIndexWithinCategory}
        />
      )}
      {playlists.length > 0 && (
        <PlaylistsResults
          playlists={playlists}
          reset={reset}
          currentCategory={currentCategory}
          itemIndexWithinCategory={itemIndexWithinCategory}
        />
      )}
      {users.length > 0 && (
        <UsersResults
          users={users}
          reset={reset}
          currentCategory={currentCategory}
          itemIndexWithinCategory={itemIndexWithinCategory}
        />
      )}
    </Flex>
  );
};

export default SearchResults;
