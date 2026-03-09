// Components
import { Divider, Flex, Image } from "theme-ui";
import {
  StyledDropdownContainer,
  StyledDropdown,
  StyledDropdownItem,
} from "./styles";
import Avatar from "@/components/Avatar";
import ConnectButton from "./ConnectButton";
import DisconnectButton from "./DisconnectButton";

// Hooks
import { useState, useRef } from "react";
import useCloseDropdown from "@/hooks/useCloseDropdown";

// Constants
import { C2_URL } from "@/constants/links";

// Types
import type { Users } from "@/types/__generated__/hasura/types";

type DropdownProps = {
  user: Partial<Users>;
  authenticated: boolean;
  loadingUser: boolean;
  isMobile: boolean;
};

const Dropdown = ({
  user,
  authenticated,
  loadingUser,
  isMobile,
}: DropdownProps) => {
  const [expanded, setExpanded] = useState<boolean>(false);

  const handleClickOutside = () => {
    setExpanded(false);
  };
  const ref = useRef<HTMLDivElement>(null);
  useCloseDropdown(ref, handleClickOutside);

  if (!authenticated) {
    return <ConnectButton loadingUser={loadingUser} />;
  }

  return (
    <StyledDropdownContainer ref={ref} onClick={() => setExpanded(!expanded)}>
      <Flex>
        <Avatar src={user?.picture_uri} userId={user?.id} size={28} />
        <Image
          src="/assets/icons/misc/chevron-down.svg"
          alt="Menu"
          width={15}
          height={15}
          sx={{ ml: 1, opacity: "0.5", userSelect: "none" }}
        />
      </Flex>

      {expanded && (
        <StyledDropdown>
          {authenticated && (
            <StyledDropdownItem
              route={`/${user.handle}`}
              text="Profile"
              icon="/assets/icons/misc/profile.svg"
            />
          )}
          {authenticated && (
            <StyledDropdownItem
              route={`/${user.handle}?tab=bookmarks`}
              text="Bookmarks"
              icon="/assets/icons/misc/bookmark-off.svg"
            />
          )}
          {authenticated && (
            <StyledDropdownItem
              route={`/${user.handle}?tab=playlists`}
              text="Playlists"
              icon="/assets/icons/misc/playlists.svg"
            />
          )}
          {authenticated && <Divider m={0} />}
          <StyledDropdownItem
            route={C2_URL}
            text="Catalog V2"
            darker={true}
            externalLink={true}
          />
          {authenticated && (
            <StyledDropdownItem
              route="/settings"
              text="Settings"
              darker={true}
            />
          )}
          {authenticated && <Divider m={0} />}
          {authenticated ? (
            <DisconnectButton isMobile={isMobile} />
          ) : (
            <ConnectButton loadingUser={loadingUser} />
          )}
        </StyledDropdown>
      )}
    </StyledDropdownContainer>
  );
};

export default Dropdown;
