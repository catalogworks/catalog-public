// Components
import { Flex, NavLink, Text } from "theme-ui";

// Types
type NavBarProps = {
  nav: any;
  setNav: (nav: any) => void;
  navItems: any[];
  isSmall?: boolean;
  isMobile?: boolean;
  currentFilter?: any;
};

const NavBar = ({
  nav,
  setNav,
  navItems,
  isSmall = false,
  isMobile,
  currentFilter,
}: NavBarProps) => (
  <Flex sx={{ alignItems: "center" }}>
    {navItems.map((navItem: any) => (
      <StyledNavLink
        key={navItem.type}
        text={navItem.text}
        quantity={navItem.quantity}
        active={nav === navItem.type || currentFilter === navItem.type}
        onClick={() => setNav(navItem.type)}
        isSmall={isSmall}
        isMobile={isMobile}
      />
    ))}
  </Flex>
);

type StyledNavLinkProps = {
  text: string;
  active: boolean;
  onClick: () => void;
  isSmall?: boolean;
  isMobile?: boolean;
  quantity?: number;
};

const StyledNavLink = ({
  text,
  active,
  onClick,
  isSmall = false,
  isMobile,
  quantity,
}: StyledNavLinkProps) => (
  <NavLink
    variant={active ? "text.navOn" : "text.navOff"}
    onClick={onClick}
    sx={{
      mr: [4, 5],
      zIndex: 100,
      textShadow: "1px 1px 3px black",
      fontSize: isSmall ? [1, 2] : [3, 3],
      flexShrink: 0,
    }}
  >
    <Flex sx={{ alignItems: "center", gap: 1 }}>
      <span>{isMobile && text === "All records" ? "All" : text} </span>
      <span>{quantity && `(${quantity})`}</span>
    </Flex>
  </NavLink>
);

export default NavBar;
