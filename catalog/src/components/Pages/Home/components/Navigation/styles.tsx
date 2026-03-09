// Components
import { Flex, NavLink } from "theme-ui";

// Constants
import { ALL, BUY_NOW } from "@/constants/nav";

// Types
type StyledNavBarContainerProps = {
  children: React.ReactNode;
};

export const StyledNavBarContainer = ({
  children,
}: StyledNavBarContainerProps) => (
  <Flex
    variant="layouts.lg"
    sx={{
      alignItems: "center",
      userSelect: "none",
      bg: ["backgroundDark", "transparent"],
      height: 50,
    }}
  >
    {children}
  </Flex>
);

type StyledNavLinkProps = {
  text: string;
  active: boolean;
  onClick: () => void;
  isSmall?: boolean;
};

export const StyledNavLink = ({
  text,
  active,
  onClick,
  isSmall = false,
}: StyledNavLinkProps) => (
  <NavLink
    variant={active ? "text.navOn" : "text.navOff"}
    onClick={onClick}
    sx={{
      mr: 5,
      fontSize: isSmall ? [1, 2, 2] : [3, 4, 4],
    }}
  >
    {text}
  </NavLink>
);

type StyledRecordsFiltersProps = {
  filter: string;
  setFilter: (filter: any) => void;
};

export const StyledRecordsFilters = ({
  filter,
  setFilter,
}: StyledRecordsFiltersProps) => (
  <Flex>
    <StyledNavLink
      text="All"
      active={filter === ALL}
      onClick={() => setFilter(ALL)}
      isSmall={true}
    />
    <StyledNavLink
      text="Buy now"
      active={filter === BUY_NOW}
      onClick={() => setFilter(BUY_NOW)}
      isSmall={true}
    />
  </Flex>
);

type StyledArtistsFiltersProps = {
  filter: any;
  setFilter: (filter: any) => void;
};

export const StyledArtistsFilters = ({
  filter,
  setFilter,
}: StyledArtistsFiltersProps) => (
  <Flex>
    <StyledNavLink
      text="All"
      active={filter === ALL}
      onClick={() => setFilter(ALL)}
      isSmall={true}
    />
  </Flex>
);
