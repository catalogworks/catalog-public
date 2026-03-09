import { Box, Flex, Heading, Link } from "theme-ui";
import NextLink from "next/link";

export const StyledTrackHighlight = ({ children }) => (
  <Flex
    sx={{
      px: [4, 6, 7, 7],
      py: [5, 5, "80px"],
      flexDirection: ["column", "column", "row"],
      justifyContent: "center",
      alignItems: ["flex-start", "center", "center"],
      gap: ["40px", "40px", 7],
    }}
  >
    {children}
  </Flex>
);

export const StyledPlayer = ({ children }) => (
  <Flex
    draggable="false"
    sx={{
      flexDirection: "column",
      justifyContent: "flex-start",
      flexShrink: ["1", "1", "2"],
      width: ["100%", "80%", "500px"],
      mt: [0, 5, 0, 0],
    }}
  >
    {children}
  </Flex>
);

export const StyledTrackInfo = ({
  fontSize,
  title,
  artistHandle,
  artistName,
}) => (
  <Box sx={{ ml: [4, 5], pb: 1, maxWidth: ["100%", "100%", "80%"] }}>
    <Heading
      sx={{
        fontSize: fontSize,
        fontWeight: "400",
        lineHeight: "1.5",
        overflowWrap: "break-word",
      }}
    >
      {title}
    </Heading>
    <NextLink href={`/${artistHandle}`} passHref legacyBehavior>
      <Link sx={{ letterSpacing: "0.025em", fontSize: [4, 5] }}>
        {artistName}
      </Link>
    </NextLink>
  </Box>
);
