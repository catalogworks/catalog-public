import React from "react";

// Components
import { Box, Flex, Input, Text, Link } from "theme-ui";
import StyledCloseButton from "@/components/styled/buttons/CloseButton";
import NextImage from "next/legacy/image";
import NextLink from "next/link";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// Utils
import { getIpfsUri } from "@/utils/ipfs";
import { Styles } from "@/types/misc";

interface SearchbarProps {
  isFullWidth?: boolean;
  setIsFullWidth?: (isFullWidth: boolean) => void;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onReset?: () => void;
  onSearch?: () => void;
  loading?: boolean;
  reset?: () => void;
}

export const StyledSearchInput = ({
  value,
  onChange,
  onFocus,
  onBlur,
}: SearchbarProps) => (
  <Input
    variant="search"
    type="text"
    value={value}
    placeholder="Search Catalog"
    onChange={onChange}
    onFocus={onFocus}
    onBlur={onBlur}
    sx={{
      pt: "1px",
      //Increased font size to prevent browsers zoom in on mobile
      fontSize: 16,
      display: ["block"],
    }}
  />
);

const SearchIcon = () => (
  <NextImage
    width={24}
    height={24}
    src="/assets/icons/misc/search.svg"
    alt="search"
    style={{ userSelect: "none", margin: "8px 0" }}
  />
);

export const StyledMobileSearchInput = ({ value, onChange, onFocus }) => {
  return (
    <Flex
      sx={{
        borderRadius: "50px",
        bg: "surface3",
        alignItems: "center",
        justifyContent: "space-between",
        minWidth: "50vw",
        px: 4,
        marginX: "auto",
        height: "36px",
      }}
    >
      <SearchIcon />
      <Input
        variant="search"
        type="text"
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        sx={{
          //Increased font size to prevent browsers zoom in on mobile
          fontSize: 16,
          pl: "12px",
          width: "100%",
          bg: "transparent",
          height: "36px",
        }}
      />
    </Flex>
  );
};
export const StyledMobileSearchFullWidth = ({
  value,
  onChange,
  reset,
}: SearchbarProps) => {
  return (
    <Flex
      sx={{
        bg: "surface3",
        alignItems: "center",
        width: "100%",
        px: 4,
        m: "auto",
        height: "50px",
        position: "absolute",
        inset: "0px",
      }}
    >
      <SearchIcon />
      <Input
        variant="search"
        type="text"
        value={value}
        onChange={onChange}
        autoFocus
        sx={{
          //Increased font size to prevent browsers zoom in on mobile
          fontSize: 16,
          pl: "12px",
          width: "100%",
          bg: "transparent",
        }}
      />
      <StyledCloseButton onClick={() => reset()} />
    </Flex>
  );
};

export const StyledLoadingOrEmptyResults = ({
  loading,
}: {
  loading: boolean;
}) => {
  return (
    <Flex
      variant={"boxes.dropdownSearchResult"}
      sx={{
        minWidth: ["100%", "100%", "50dvw"],
        maxWidth: ["100%", "100%", "50dvw"],
        position: "absolute",
        background: "surface1",
        top: 50,
        left: 0,
        borderRadius: 0,
        py: 4,
        minHeight: 84,
        cursor: "default",
        // reset theme hover
        "&:hover": {
          bg: "surface1",
        },
      }}
    >
      <SkeletonTheme baseColor="#242424" highlightColor="#383838">
        {loading ? (
          <Flex
            sx={{
              gap: 4,
              alignItems: "center",
              justifyContent: "center",
              maxHeight: 44,
            }}
          >
            <Skeleton width={44} height={44} borderRadius={0} />
            <Flex
              sx={{
                flexDirection: "column",
                position: "relative",
                gap: 4,
              }}
            >
              <Skeleton
                width={100}
                height={10}
                inline={true}
                style={{ position: "absolute", top: -2 }}
              />
              <Skeleton
                width={150}
                height={10}
                inline={true}
                style={{ position: "absolute" }}
              />
            </Flex>
          </Flex>
        ) : (
          <Text
            as="div"
            color="text3"
            sx={{ fontSize: 2, fontVariationSettings: '"wght" 500' }}
          >
            No results
          </Text>
        )}
      </SkeletonTheme>
    </Flex>
  );
};

interface StyledSearchResultItemProps {
  onClick: () => void;
  children: React.ReactNode;
  href: string;
  highlighted?: boolean;
}
export const StyledSearchResultItem = ({
  onClick,
  children,
  href,
  highlighted,
}: StyledSearchResultItemProps) => (
  <NextLink href={href} passHref legacyBehavior>
    <Link
      sx={{
        "&:hover": {
          opacity: 1,
        },
      }}
    >
      <Flex
        onClick={onClick}
        variant={"boxes.dropdownSearchResult"}
        sx={{
          background: highlighted && "surface3",
        }}
      >
        {children}
      </Flex>
    </Link>
  </NextLink>
);

interface StyledCoverArtProps {
  artCover: string;
  title: string;
  artistName: string;
}
export const StyledCoverArt = ({
  artCover,
  title,
  artistName,
}: StyledCoverArtProps) => (
  <Box
    sx={{
      width: "44px",
      height: "44px",
      flexShrink: 0,
    }}
  >
    <NextImage
      priority
      quality={15}
      src={getIpfsUri(artCover)}
      width={44}
      height={44}
      layout="responsive"
      objectFit="cover"
      alt={`Cover art for ${title} by ${artistName}`}
    />
  </Box>
);

export const StyledResultHeader = ({ title }: { title: string }) => {
  return (
    <Flex
      data-skip-nav="true"
      sx={{
        bg: "surface2",
        px: [4, 5],
        py: 2,
        borderTop: "1px solid",
        borderColor: "border1",
        borderBottom: "1px solid",
        borderBottomColor: "border1",
      }}
    >
      <Text
        sx={{
          fontSize: 1,
          textTransform: "uppercase",
          color: "text3",
          fontVariationSettings: '"wght" 500',
          letterSpacing: "0.7px",
        }}
      >
        {title}
      </Text>
    </Flex>
  );
};

export const StyledTruncatedText = ({
  text,
  color,
  styles,
}: {
  text: string;
  color: string;
  styles?: Styles;
}) => (
  <Text
    sx={{
      fontSize: 2,
      color,
      maxWidth: ["40vw", "20vw", "30vw"],
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      lineHeight: "normal",
      margin: 0,
      ...styles,
    }}
  >
    {text}
  </Text>
);

export const StyledSearchErrorWhileFetching = () => (
  <Flex
    variant={"boxes.dropdownSearchResult"}
    sx={{
      minWidth: ["100%", "55dvw"],
      maxWidth: ["100%", "55dvw"],
      position: "absolute",
      background: "surface1",
      top: 50,
      left: 0,
      borderRadius: 0,
      py: 20,
      minHeight: 84,
      // reset theme hover
      "&:hover": {
        bg: "surface1",
      },
    }}
  >
    <Text as="div" color="red" sx={{ fontSize: 2 }}>
      Error fetching results. Try refreshing the page.
    </Text>
  </Flex>
);
