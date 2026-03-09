import { Flex, Heading, AspectRatio } from "theme-ui";

export const StyledAspectRatio = ({ children }) => (
  <AspectRatio
    ratio={1 / 1}
    sx={{
      position: "relative",
      placeItems: "center",
      cursor: "pointer",
      lineHeight: 0,
      mt: "-100%",
      userSelect: "none",
    }}
  >
    {children}
  </AspectRatio>
);

export const StyledGridItemTitle = ({ title }) => (
  <Heading
    sx={{
      fontSize: [3, 3],
      fontFamily: "heading",
      fontWeight: "500",
      variant: "links.secondary",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
      overflow: "hidden",
      verticalAlign: "text-bottom",
      flexGrow: "2",
      width: "100%",
      display: "inline-block",
      lineHeight: "1.2",
      "&:hover": {
        color: "text",
      },
    }}
  >
    {title}
  </Heading>
);

export const StyledInfoTag = ({ children }) => (
  <Flex
    sx={{
      px: 3,
      pb: "2px",
      height: "28px",
      textAlign: "center",
      userSelect: "none",
      verticalAlign: "center",
      justifyContent: "center",
      alignItems: "center",
      lineHeight: "1.2",
      borderRadius: "round",
      bg: "surface3",
      flexShrink: 0,
      ml: 2,
      fontVariantNumeric: "tabular-nums",
      fontVariationSettings: `'wght' 400`,
    }}
  >
    {children}
  </Flex>
);
