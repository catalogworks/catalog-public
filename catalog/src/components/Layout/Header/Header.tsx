import NextLink from "next/link";

// Components
import { Box, Divider, Flex, Grid, Heading, Image, Link } from "theme-ui";
import ConnectModal from "@/components/modals/ConnectModal";
import WalletConfirmationModal from "@/components/modals/WalletConfirmationModal";
import KeyboardShortcutsModal from "@/components/modals/KeyboardShortcutsModal";
import NewSearchBar from "./NewSearchBar";
import Dropdown from "./Dropdown/Dropdown";
import SwitchTransition from "@/components/transitions/SwitchTransition";
import MobileDropdown from "./Dropdown/MobileDropdown";

// Hooks
import { useResponsiveValue } from "@theme-ui/match-media";
import { useContext, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useInterval } from "@/hooks/useInterval";

// Utils
import { currentDate } from "@/utils/date";

// Context
import { ModalContext, UserContext } from "@/store";

// Constants
import { ZI_HEADER } from "@/constants/zIndex";
import {
  CONNECT_MODAL,
  WALLET_CONFIRMATION_MODAL,
  KEYBOARD_SHORTCUTS_MODAL,
} from "@/constants/modals";

const clgLogoSrc =
  process.env.NODE_ENV === "production"
    ? "/assets/icons/logo.svg"
    : "/assets/icons/logoPurp.svg";

const Header = () => {
  const [showDate, setShowDate] = useState<boolean>(false);
  const [showSearchIcon, setShowSearchIcon] = useState<boolean>(false);
  const router = useRouter();
  const path = useMemo<string>(() => router.pathname, [router.pathname]);
  const onHomePage = useMemo<boolean>(() => path === "/", [path]);
  const onSignupPage = useMemo<boolean>(() => path === "/signup", [path]);
  const onAboutPage = useMemo<boolean>(() => path === "/about", [path]);
  const onPlaylistsePage = useMemo<boolean>(
    () =>
      path.includes("/playlists") &&
      !path.includes("/playlists/new") &&
      !path.includes("/playlists/edit"),
    [path],
  );

  const { isOpen, modalType } = useContext(ModalContext);
  const [userState] = useContext(UserContext);
  const { authenticated, loading: loadingUser, user, isMobile } = userState;

  const isMobileBreakpoint: boolean = useResponsiveValue([true, false]);

  useInterval(() => {
    setShowDate(!showDate);
  }, 10000);

  return (
    <>
      <Grid
        columns={isMobileBreakpoint ? null : 3}
        sx={{
          display: isMobileBreakpoint && "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 50,
          width: "100%",
          position: "fixed",
          top: 0,
          bg:
            !onHomePage && !onAboutPage && !onPlaylistsePage
              ? "background"
              : "backgroundDark",
          zIndex: ZI_HEADER,
        }}
      >
        <Flex
          pl={4}
          sx={
            !isMobileBreakpoint && {
              justifySelf: "stretch",
              flex: "1",
              alignItems: "center",
            }
          }
        >
          <NextLink href="/" passHref legacyBehavior>
            <Link
              sx={{
                pt: isMobileBreakpoint ? 0 : 2,
                display: "flex",
                flexShrink: "0",
              }}
            >
              {!isMobileBreakpoint ? (
                <SwitchTransition
                  tKey={showSearchIcon}
                  translateY={10}
                  speed={90}
                >
                  <Image
                    width={24}
                    height={24}
                    src={
                      showSearchIcon
                        ? "/assets/icons/misc/search.svg"
                        : clgLogoSrc
                    }
                    alt={showSearchIcon ? "Search" : "Catalog logo"}
                    sx={{ mr: 4, userSelect: "none" }}
                  />
                </SwitchTransition>
              ) : (
                <Image
                  width={24}
                  height={24}
                  src={clgLogoSrc}
                  alt="Catalog logo"
                  sx={{ mr: 4, userSelect: "none" }}
                />
              )}
            </Link>
          </NextLink>
          {!isMobileBreakpoint && (
            <NewSearchBar setShowSearchIcon={setShowSearchIcon} />
          )}
        </Flex>
        {isMobileBreakpoint && (
          <NewSearchBar setShowSearchIcon={setShowSearchIcon} />
        )}
        {!isMobileBreakpoint && (
          <Box sx={{ justifySelf: "center" }}>
            <SwitchTransition tKey={showDate} translateY={10} speed={700}>
              <Heading
                variant="text.logo"
                sx={{ pt: 0, userSelect: "none", lineHeight: 1 }}
              >
                {showDate ? currentDate() : "Catalog"}
              </Heading>
            </SwitchTransition>
          </Box>
        )}
        <Flex px={4} sx={{ alignItems: "center", justifySelf: "end" }}>
          {!onSignupPage &&
            (isMobile ? (
              <MobileDropdown
                user={user}
                isMobile={isMobileBreakpoint}
                authenticated={authenticated}
                loadingUser={loadingUser}
              />
            ) : (
              <Dropdown
                user={user}
                isMobile={isMobileBreakpoint}
                authenticated={authenticated}
                loadingUser={loadingUser}
              />
            ))}
        </Flex>
        {!onHomePage && (
          <Divider
            sx={{
              m: 0,
              position: "fixed",
              top: "50px",
              width: "100%",
              color: "border1",
            }}
          />
        )}
        {onHomePage ? (
          <Divider
            sx={{
              display: ["auto", "none"],
              m: 0,
              position: "fixed",
              top: "50px",
              width: "100%",
              color: "border1",
            }}
          />
        ) : null}
      </Grid>

      {isOpen && modalType === CONNECT_MODAL && <ConnectModal />}
      {isOpen && modalType === WALLET_CONFIRMATION_MODAL && (
        <WalletConfirmationModal />
      )}

      {isOpen && modalType === KEYBOARD_SHORTCUTS_MODAL && (
        <KeyboardShortcutsModal />
      )}
    </>
  );
};

export default Header;
