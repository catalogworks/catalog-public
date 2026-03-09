import { Box, Divider, Flex, Heading } from "theme-ui";

export const TrackInfoContainer = ({ children }) => (
  <Flex
    sx={{
      flexDirection: "column",
      width: "100%",
      p: 0,
      m: 0,
      fontSize: [2, 3],
      gap: ["48px", "48px", 7],
    }}
  >
    {children}
  </Flex>
);

export const TrackInfoSection = ({ headerText, children }) => (
  <Box>
    <Heading>{headerText}</Heading>
    <Divider mb={4} />
    {children}
  </Box>
);

export const Inner = ({ children }) => (
  <Flex
    sx={{
      flexDirection: "column",
      py: [1, 1, 1, 4],
    }}
  >
    {children}
  </Flex>
);

export const StyledProperty = ({ children }) => (
  <Flex
    sx={{
      flexDirection: "row",
      justifyContent: ["space-between", "flex-start", "flex-start"],
      gap: 2,
    }}
  >
    {children}
  </Flex>
);
