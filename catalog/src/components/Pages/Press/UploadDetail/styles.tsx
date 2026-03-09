import { Box, Divider, Flex, Progress, Text } from "theme-ui";

export const StyledStatusBar = ({ children }) => (
  <Box
    sx={{
      mb: 0,
      position: "sticky",
      top: 51,
      bg: "background",
      userSelect: "none",
      color: "text3",
      zIndex: 100,
      fontSize: 2,
    }}
  >
    <Flex
      variant="layouts.sm"
      sx={{
        justifyContent: "space-between",
        alignItems: "center",
        height: "50px",
        py: 2,
      }}
    >
      {children}
    </Flex>

    <Divider my={0} />
  </Box>
);

export const StyledUploadHighlight = ({ children }) => (
  <Flex
    variant="layouts.sm"
    sx={{
      flexDirection: ["column", "column", "row"],
      justifyContent: "space-around",
      alignItems: ["flex-start", "flex-start", "center"],
      my: ["32px", "48px"],
    }}
  >
    {children}
  </Flex>
);

export const StyledProgressBar = ({ timeElapsed, progress, duration }) => (
  <Flex
    sx={{
      alignItems: "center",
      minWidth: [150, 250, 250, 450],
      maxWidth: "100%",
      userSelect: "none",
    }}
  >
    <Text as="div" sx={{ width: "45px" }}>
      {timeElapsed}
    </Text>
    <Progress
      max={100}
      value={progress}
      sx={{
        mx: 4,
        color: "primary",
        height: "2px",
        borderRadius: "round",
        backgroundColor: "border1",
      }}
    />
    <Text as="div" sx={{ width: "45px", color: "text3" }}>
      {duration}
    </Text>
  </Flex>
);

export const StyledPlayer = ({ children }) => (
  <Flex
    sx={{
      flexDirection: "column",
      justifyContent: "flex-start",
      flexShrink: ["1", "1", "0"],
      flexGrow: "1",
      width: ["100%", "100%", "auto"],
      minWidth: "50%",
      ml: [0, 0, 6, 7],
      mt: [5, 5, 0, 0],
      mb: 2,
    }}
  >
    {children}
  </Flex>
);

export const StyledUploadInfo = ({ children }) => (
  <Box
    sx={{
      pt: 5,
      pb: 6,
      width: "100%",
      fontSize: [2, 3],
    }}
  >
    {children}
  </Box>
);

export const StyledProperty = ({ children }) => (
  <Flex
    sx={{
      flexDirection: [null, null, "column"],
      justifyContent: ["space-between", null],
      width: ["100%", "100%", "auto"],
      mr: [0, 0, 8],
    }}
  >
    {children}
  </Flex>
);
