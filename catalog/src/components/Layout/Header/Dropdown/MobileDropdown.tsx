// Hooks
import { useState } from "react";

// Components
import { Divider, Image } from "theme-ui";
import { StyledDropdownItem, StyledDrawerHandle } from "./styles";
import ConnectButton from "./ConnectButton";
import DisconnectButton from "./DisconnectButton";
import { Drawer } from "./Drawer";

// Constants
import { C2_URL } from "@/constants/links";

// Types
type MobileDropdownProps = {
  user: any; // "minimal" user
  authenticated: boolean;
  loadingUser: boolean;
  isMobile: boolean;
};

const MobileDropdown = ({
  user,
  authenticated,
  loadingUser,
  isMobile,
}: MobileDropdownProps) => {
  const [expanded, setExpanded] = useState<boolean>(false);

  return (
    <>
      <Image
        src="/assets/icons/misc/menu.svg"
        alt="Menu"
        onClick={() => setExpanded(!expanded)}
      />
      {expanded && (
        <Drawer
          expanded={expanded}
          setExpanded={setExpanded}
          authenticated={authenticated}
        >
          <StyledDrawerHandle />
          {authenticated && (
            <StyledDropdownItem
              route={`/${user.handle}`}
              text="Profile"
              isMobile={isMobile}
              icon="/assets/icons/misc/profile.svg"
              onClick={() => setExpanded(false)}
            />
          )}
          {authenticated && (
            <StyledDropdownItem
              route={`/${user.handle}?tab=bookmarks`}
              text="Bookmarks"
              isMobile={isMobile}
              icon="/assets/icons/misc/bookmark-off.svg"
              onClick={() => setExpanded(false)}
            />
          )}
          {authenticated && (
            <StyledDropdownItem
              route={`/${user.handle}?tab=playlists`}
              text="Playlists"
              isMobile={isMobile}
              icon="/assets/icons/misc/playlists.svg"
              onClick={() => setExpanded(false)}
            />
          )}
          {authenticated && <Divider m={0} />}
          <StyledDropdownItem
            route={C2_URL}
            text="Catalog V2"
            isMobile={isMobile}
            darker={authenticated}
            externalLink={true}
          />
          {authenticated && (
            <StyledDropdownItem
              route="/settings"
              text="Settings"
              isMobile={isMobile}
              darker={authenticated}
              onClick={() => setExpanded(false)}
            />
          )}
          <StyledDropdownItem
            route="/about"
            text="About"
            isMobile={isMobile}
            darker={authenticated}
            onClick={() => setExpanded(false)}
          />
          {authenticated && <Divider m={0} />}
          {authenticated ? (
            <DisconnectButton isMobile={isMobile} />
          ) : (
            <ConnectButton loadingUser={loadingUser} isMobile={isMobile} />
          )}
        </Drawer>
      )}
    </>
  );
};

export default MobileDropdown;
