// Components
import { Box, Flex, Divider } from "theme-ui";
import NavBar from "./NavBar";

// Constants
import {
  HOME_ARTISTS_FILTERS,
  HOME_RECORDS_FILTERS,
  RECORDS,
  ARTISTS,
} from "@/constants/nav";

// Hooks
import { useState, useEffect } from "react";
import { useRouter } from "next/router";

// Types
type StickyNavBarProps = {
  nav: any;
  setNav: (nav: any) => void;
  isMobile?: boolean;
  navItems?: any[];
  isSmall?: boolean;
  styles?: any;
  currentFilter?: string;
  children?: React.ReactNode;
};

const StickyNavBar = ({
  nav,
  setNav,
  isMobile,
  navItems,
  isSmall = false,
  styles = null,
  currentFilter,
  children,
}: StickyNavBarProps) => {
  const [filters, setFilters] = useState(HOME_RECORDS_FILTERS);
  const currentRoute = useRouter().pathname;
  const isHomePageRoute = currentRoute === "/";

  useEffect(() => {
    if (nav === RECORDS) return setFilters(HOME_RECORDS_FILTERS);
    if (nav === ARTISTS) return setFilters(HOME_ARTISTS_FILTERS);
  }, [nav]);

  if (navItems && navItems.length === 0) {
    return (
      <Box
        sx={{
          mb: 0,
          position: "sticky",
          top: 50,
          userSelect: "none",
        }}
      >
        <Divider mt={0} mb={0} color="border2" sx={{ maxWidth: "100%" }} />
      </Box>
    );
  } else {
    return (
      <Box
        sx={{
          position: "sticky",
          top: 50,
          bg: isMobile ? "surface1" : "background",
          userSelect: "none",
          zIndex: 100,
          borderTop: isHomePageRoute && "1px solid",
          borderColor: isHomePageRoute && "border2",
        }}
      >
        <Flex
          variant="layouts.lg"
          sx={{
            py: 2,
            justifyContent: "space-between",
            alignItems: "center",
            mt: isMobile && "-1px",
            height: 50,
            ...styles,
          }}
        >
          <NavBar
            nav={nav}
            setNav={setNav}
            navItems={navItems || filters}
            isSmall={isSmall}
            isMobile={isMobile}
            currentFilter={currentFilter}
          />
          {children}
        </Flex>

        <Divider mt={0} mb={0} color="border2" sx={{ maxWidth: "100%" }} />
      </Box>
    );
  }
};

export default StickyNavBar;
