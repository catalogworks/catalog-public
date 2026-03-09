// Components
import { IconButton, Flex, Grid, Image, Link, Text, Box } from "theme-ui";
import Spinner from "@/components/Spinner";
import NextLink from "next/link";

type StyledControlsButtonProps = {
  openKeyboardShortcutsModal: () => void;
};

export const StyledControlsButton = ({
  openKeyboardShortcutsModal,
}: StyledControlsButtonProps) => (
  <Flex
    sx={{
      flexDirection: "column",
      zIndex: 10,
      position: "fixed",
      top: 7,
      right: 3,
      textAlign: "right",
      fontSize: [1, 1, 1],
    }}
  >
    <IconButton
      onClick={openKeyboardShortcutsModal}
      sx={{
        flexShrink: "0",
        userSelect: "none",
        cursor: "pointer",
        minWidth: "44px",
        height: "38px",
        border: "1px solid",
        borderColor: "border1",
        bg: "#1A1A1ACC",
        borderRadius: "sm",
        "&:hover": {
          bg: "surface3",
        },
        "&:active": {
          opacity: 0.6,
        },
      }}
    >
      <Image
        draggable="false"
        width={20}
        height={20}
        src="/assets/icons/misc/command.svg"
        alt="Controls"
      />
    </IconButton>
  </Flex>
);

export const StyledAboutLink = () => (
  <NextLink href="/about" passHref legacyBehavior>
    <Link
      sx={{
        color: "purple",
        fontSize: [1, 1],
        position: "fixed",
        top: "50%",
        opacity: 1,
        left: 0,
        zIndex: 10,
        userSelect: "none",
        pr: 2,
        letterSpacing: ".1em",
        transformOrigin: "center",
        MozTransfrom: "translateY(-50%) rotate(90deg)",
        WebkitTransform: "translateY(-50%) rotate(90deg)",
        transform: "translateY(-50%) rotate(90deg)",
      }}
    >
      ABOUT
    </Link>
  </NextLink>
);

type StyledFeatureContainerProps = {
  children: React.ReactNode;
};

export const StyledFeatureContainer = ({
  children,
}: StyledFeatureContainerProps) => (
  <Grid
    sx={{
      placeItems: "center",
      width: "100vw",
      height: ["90vh", `100vh`],
      bg: "backgroundDark",
      position: ["relative", "relative", "sticky"],
      display: ["grid", "grid"],
      top: 0,
      zIndex: 0,
    }}
  >
    {children}
  </Grid>
);

type StyledNavLinkContainerProps = {
  children: React.ReactNode;
};

export const StyledNavLinkContainer = ({
  children,
}: StyledNavLinkContainerProps) => (
  <Flex
    sx={{
      position: "fixed",
      justifyContent: "center",
      top: "85px",
      left: 0,
      m: "auto",
      width: "100%",
      zIndex: 100,
    }}
  >
    {children}
  </Flex>
);

type StyledNavLinkProps = {
  title: string;
  href: string;
};

export const StyledNavLink = ({ title, href }: StyledNavLinkProps) => (
  <NextLink href={href} passHref legacyBehavior>
    <Link
      sx={{
        fontSize: [1, 2],
        color: "text3",
        fontWeight: "book",
        fontFamily: "heading",
        letterSpacing: "0.1em",
        mx: 3,
        "&:hover": {
          color: "text",
          opacity: 0.9,
        },
      }}
    >
      {title}
    </Link>
  </NextLink>
);

export const StyledDownArrow = () => (
  <Text
    as="div"
    sx={{
      position: "fixed",
      bottom: "25px",
      left: "50%",
      transform: "translateX(-50%)",
      color: "text3",
      zIndex: 10,
      opacity: 0.6,
      fontSize: "20px",
      userSelect: "none",
    }}
  >
    ↓
  </Text>
);

export const FullWidthSpinner = (
  <Box sx={{ width: "100%", textAlign: "center", mt: 5 }}>
    <Spinner />
  </Box>
);

export const NoRecordsText = (
  <Text as="div" color="text3">
    No records to display
  </Text>
);
