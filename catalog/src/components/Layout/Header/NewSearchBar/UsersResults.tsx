import React from "react";

// Components
import { Box, Divider, Flex, Text } from "theme-ui";
import Avatar from "@/components/Avatar";
import {
  StyledResultHeader,
  StyledSearchResultItem,
  StyledTruncatedText,
} from "./styles";

// Utils
import { trackSearchResultInMixpanel } from "@/utils/search";

// Types
import { SearchUser } from "@/types/search";

interface UsersResultsProps {
  users: SearchUser[];
  currentCategory: string;
  itemIndexWithinCategory: number;
  reset: () => void;
}

const UsersResults = ({
  users,
  currentCategory,
  itemIndexWithinCategory,
  reset,
}: UsersResultsProps) => {
  const handleClick = (href: string) => {
    trackSearchResultInMixpanel(href, "User");
    reset();
  };

  return (
    <Box>
      <StyledResultHeader title="Users" />

      {users.map((user, i) => {
        const { handle, name, picture_uri, owned_tokens_count } = user;
        const href = `/${handle}`;
        const highlighted =
          i === itemIndexWithinCategory && currentCategory === "users";

        return (
          <React.Fragment key={i}>
            <StyledSearchResultItem
              onClick={() => handleClick(href)}
              href={href}
              highlighted={highlighted}
            >
              <Flex
                sx={{
                  width: "100%",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Flex>
                  <Avatar size={44} src={picture_uri} />
                  <Flex
                    sx={{
                      flexDirection: "column",
                      justifyContent: "space-around",
                      ml: 4,
                    }}
                  >
                    <StyledTruncatedText
                      text={name}
                      color={"primaryText"}
                      styles={{ fontVariationSettings: '"wght" 500' }}
                    />
                    <StyledTruncatedText text={`@${handle}`} color={"text3"} />
                  </Flex>
                </Flex>
                {owned_tokens_count > 0 && (
                  <Text
                    sx={{
                      fontSize: 1,
                      color: "text3",
                      letterSpacing: "0.7px",
                    }}
                  >
                    {owned_tokens_count}{" "}
                    {owned_tokens_count === 1 ? "RECORD" : "RECORDS"}
                  </Text>
                )}
              </Flex>
            </StyledSearchResultItem>
            {i === 0 && users.length > 1 && (
              <Divider m={0} data-skip-nav="true" />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
};

export default UsersResults;
