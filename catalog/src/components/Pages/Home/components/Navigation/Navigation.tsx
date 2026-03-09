// Components
import { Box } from "theme-ui";
import { StyledNavBarContainer } from "./styles";
import Dropdown from "@/components/Dropdown";
import StickyNavBar from "@/components/nav/StickyNavBar";
import NavBar from "@/components/nav/NavBar";

// Constants
import {
  ARTISTS_SORTING_OPTIONS,
  HOME_NAV_ITEMS,
  RECORD_SORTING_OPTIONS,
} from "@/constants/nav";

// Types
import { NavTypes, RecordFilterTypes, SortTypes } from "@/types/enums/nav";
type NavigationProps = {
  isMobile: boolean;
  nav: NavTypes;
  filter: RecordFilterTypes;
  sorting: SortTypes;
  setNav: (nav: NavTypes) => void;
  setFilter: (filter: RecordFilterTypes) => void;
  setSorting: (sorting: SortTypes) => void;
};

const Navigation = ({
  isMobile,
  nav,
  filter,
  sorting,
  setNav,
  setFilter,
  setSorting,
}: NavigationProps) => {
  return (
    <Box
      sx={{
        position: "sticky",
        top: [49, 0],
        zIndex: 100,
        backgroundColor: ["backgroundDark", "backgroundDark", "transparent"],
      }}
    >
      <StyledNavBarContainer>
        <NavBar nav={nav} setNav={setNav} navItems={HOME_NAV_ITEMS} />
      </StyledNavBarContainer>

      <StickyNavBar
        nav={nav}
        setNav={setFilter}
        currentFilter={filter}
        isSmall={true}
        isMobile={isMobile}
      >
        <Dropdown
          options={
            nav === NavTypes.RECORDS
              ? RECORD_SORTING_OPTIONS
              : ARTISTS_SORTING_OPTIONS
          }
          selected={sorting}
          setSelection={setSorting}
        />
      </StickyNavBar>
    </Box>
  );
};
export default Navigation;
