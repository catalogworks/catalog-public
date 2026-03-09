// Components
import CatalogUserResult from "./CatalogUserResult";
import AddressResult from "./AddressResult";
import EnsResult from "./EnsResult";
import { StyledResultItem, StyledResults } from "./styles";
import { Box, Flex, Input, Text } from "theme-ui";

// Hooks
import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useEnsAddress, useEnsAvatar } from "wagmi";

// GQL
import { SEARCH_USERS_BY_HANDLE_AND_NAME } from "@/gql/queries";
import type { SearchUsersByHandleAndNameQuery } from "@/types/__generated__/hasura/types";
import { usersFetcher } from "@/actions/fetchers";

// Utils
import { isValidAddress } from "@/utils/forms";

// Constants
import { ALREADY_A_RECIPIENT } from "@/constants/errors";

// Types
import type { Recipients, Result } from "@/types/splits";

type User = {
  id: string;
  handle: string;
  name: string;
  picture_uri: string;
};

interface SearchProps {
  addToRecipientsList: (recipient: Recipients) => void;
  recipientList: Recipients[];
  error: string;
  setError: (error: string) => void;
}

const Search = ({
  addToRecipientsList,
  recipientList,
  error,
  setError,
}: SearchProps) => {
  const [searchValue, setSearchValue] = useState("");
  const [suggestions, setSuggestions] = useState(null);

  const { data: catalogUsers } = useQuery(
    [SEARCH_USERS_BY_HANDLE_AND_NAME, searchValue],
    usersFetcher,
    { enabled: !!searchValue },
  );

  const { data: ensAddress } = useEnsAddress({
    name: searchValue,
    query: { enabled: !!searchValue },
  });

  const { data: ensAvatar } = useEnsAvatar({
    name: `0x${ensAddress?.toLowerCase().slice(2)}`,
    query: { enabled: !!ensAddress },
  });

  const handleChange = ({ target: { value } }) => {
    setSearchValue(value);
  };

  const handleEsc = useCallback((e) => {
    if (e.key === "Escape") {
      setSuggestions(null);
      setSearchValue("");
    }
  }, []);
  useEffect(() => {
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("keydown", handleEsc);
    };
  }, [handleEsc]);

  useEffect(() => {
    const notFound =
      searchValue &&
      !catalogUsers &&
      !ensAddress &&
      !isValidAddress(searchValue);

    if (!searchValue || notFound) {
      setSuggestions(null);
    }
    const inputCatalogUsers = catalogUsers as SearchUsersByHandleAndNameQuery;
    if (
      searchValue &&
      inputCatalogUsers &&
      inputCatalogUsers.catalog_users.length > 0
    ) {
      const catalogUsersWithType = inputCatalogUsers.catalog_users.map(
        (user: User) => ({
          ...user,
          avatar: user.picture_uri,
          address: user.id,
          type: "catalog",
        }),
      );
      setSuggestions(catalogUsersWithType);
    }
    if (ensAddress && !isValidAddress(searchValue)) {
      setSuggestions([
        {
          type: "ens",
          name: searchValue,
          address: ensAddress,
          avatar: ensAddress ? ensAvatar : null,
        },
      ]);
    }
    if (isValidAddress(searchValue)) {
      setSuggestions([
        {
          type: "address",
          address: searchValue,
        },
      ]);
    }
  }, [searchValue, catalogUsers, ensAddress, ensAvatar]);

  const renderSuggestionByType = (suggestion: Result) => {
    switch (suggestion.type) {
      case "catalog":
        return <CatalogUserResult suggestion={suggestion} />;
      case "ens":
        return <EnsResult suggestion={suggestion} />;
      case "address":
        return <AddressResult suggestion={suggestion} />;
    }
  };
  const handleAddToRecipientList = (suggestion: Result) => {
    if (
      recipientList.find(
        (recipient) =>
          recipient.address.toLowerCase() === suggestion.address.toLowerCase(),
      )
    ) {
      setError(ALREADY_A_RECIPIENT);
      setSuggestions(null);
      setSearchValue("");
      return;
    }
    const formattedResult = {
      ...suggestion,
      address: suggestion.address.toLowerCase() as `0x${string}`,
      percentAllocation: 0,
      isController: false,
    };
    addToRecipientsList(formattedResult);
    setSuggestions(null);
    setSearchValue("");
  };
  return (
    <Flex sx={{ flexDirection: "column", position: "relative" }}>
      <Input
        type="text"
        value={searchValue}
        onChange={handleChange}
        onFocus={() => setError(null)}
        placeholder="Enter name, handle, or ETH address"
        sx={{ mt: 5 }}
      />
      <Box sx={{ minHeight: 25, height: 25 }}>
        <Text sx={{ fontSize: 2, color: "red" }}>{error ?? ""}</Text>
      </Box>
      {suggestions && suggestions.length > 0 && (
        <StyledResults>
          {suggestions.map((suggestion: Result) => {
            return (
              <StyledResultItem
                key={suggestion.id}
                onClick={() => handleAddToRecipientList(suggestion)}
              >
                {renderSuggestionByType(suggestion)}
              </StyledResultItem>
            );
          })}
        </StyledResults>
      )}
    </Flex>
  );
};

export default Search;
