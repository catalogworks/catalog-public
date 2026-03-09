import { Box, Flex, Text } from "theme-ui";

const NavItem = ({ children, active }) => (
  <Flex sx={{ mx: 1, flexDirection: "column", alignItems: "center" }}>
    <Text
      as="div"
      sx={{
        variant: "text.smallCaps",
        mb: 2,
        color: active ? "primary" : "text3",
      }}
    >
      {active ? <>{children}</> : <>&nbsp;</>}
    </Text>
    <Box
      sx={{
        width: "225px",
        height: "4px",
        borderRadius: "round",
        bg: active ? "primary" : "border3",
      }}
    ></Box>
  </Flex>
);

export default NavItem;
