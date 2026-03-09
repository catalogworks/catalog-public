import Image from "next/image";
import NextLink from "next/link";
import React, { RefObject } from "react";
// Components
import { Box, Button, Flex, Grid, Link, Text } from "theme-ui";

interface StyledDropdownContainerProps {
  children: React.ReactNode;
  onClick?: () => void;
  ref?: RefObject<HTMLDivElement>;
}
// eslint-disable-next-line react/display-name
export const StyledDropdownContainer = React.forwardRef<
  HTMLDivElement,
  StyledDropdownContainerProps
>(({ children, onClick }, ref) => (
  <Grid
    onClick={onClick}
    sx={{
      cursor: "pointer",
      placeItems: "center",
    }}
    ref={ref}
  >
    {children}
  </Grid>
));

type StyledDropdownProps = {
  children: React.ReactNode;
};

export const StyledDropdown = ({ children }: StyledDropdownProps) => (
  <Box
    sx={{
      variant: "boxes.dropdown",
      position: "fixed",
      top: [0, 7],
      right: [0, 3],
      left: [0, "auto"],
      display: ["flex", "block"],
      width: ["100vw", "255px"],
      height: ["100%", "auto"],
      border: "2px solid",
      borderRadius: "md",
      backgroundColor: ["backgroundDark", "surface1"],
      overflow: "hidden",
    }}
  >
    {children}
  </Box>
);

type DropdownItemInnerProps = {
  text: string;
  isMobile: boolean;
  icon?: string;
  darker?: boolean;
};

export const DropdownItemInner = ({
  text,
  isMobile,
  icon,
  darker,
}: DropdownItemInnerProps) => (
  <>
    <Flex
      variant="boxes.dropdownItem"
      sx={{
        gap: isMobile ? 4 : 3,
        pl: [5, 4],
        height: 56,
        "&:hover": {
          backgroundColor: isMobile && "transparent",
        },
      }}
    >
      {icon && (
        <Image
          src={icon}
          alt={text}
          width={24}
          height={24}
          sx={{
            mt: text.toLowerCase() == "playlists" && "4px",
          }}
        />
      )}
      <Text
        as="div"
        sx={{
          fontSize: [4, 3],
          color: darker ? "text3" : "#FFFFFF",
        }}
      >
        {text}
      </Text>
    </Flex>
  </>
);

type StyledDropdownItemProps = {
  route: string;
  text: string;
  externalLink?: boolean;
  isMobile?: boolean;
  icon?: string;
  darker?: boolean;
  onClick?: () => void;
};

export const StyledDropdownItem = ({
  route,
  text,
  isMobile,
  externalLink = false,
  icon,
  darker,
  onClick,
}: StyledDropdownItemProps) => (
  <>
    {externalLink ? (
      <Link
        href={route}
        target="_blank"
        onClick={onClick}
        sx={{
          "&:hover": {
            opacity: 1,
          },
        }}
      >
        <DropdownItemInner
          text={text}
          isMobile={isMobile}
          icon={icon}
          darker={darker}
        />
      </Link>
    ) : (
      <NextLink href={route} passHref legacyBehavior>
        <Link
          onClick={onClick}
          sx={{
            "&:hover": {
              opacity: 1,
            },
          }}
        >
          <DropdownItemInner
            text={text}
            isMobile={isMobile}
            icon={icon}
            darker={darker}
          />
        </Link>
      </NextLink>
    )}
  </>
);

type StyledConnectButtonProps = {
  onClick: () => void;
  children: React.ReactNode;
};

export const StyledConnectButton = ({
  onClick,
  children,
}: StyledConnectButtonProps) => (
  <Button bg="transparent" variant="textButton" onClick={onClick} pr={0}>
    <Flex>{children}</Flex>
  </Button>
);

export const StyledDrawerHandle = () => (
  <Flex
    sx={{
      justifyContent: "center",
      alignItems: "center",
      height: 15,
    }}
  >
    <Box
      sx={{
        width: "51px",
        height: "4px",
        backgroundColor: "border2",
        borderRadius: "4px",
      }}
    />
  </Flex>
);
