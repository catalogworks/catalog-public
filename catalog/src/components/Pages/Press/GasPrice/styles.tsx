import { Flex, Text } from "theme-ui";
export const StyledGasDisplay = ({ avgGasPrice }) => (
  <Flex
    sx={{
      border: "1px solid",
      borderRadius: "sm",
      bg: "#1A1A1A",
      userSelect: "none",
      color: "text3",
      p: "5px 16px 6px 16px",
      borderColor: "border1",
    }}
  >
    <Flex sx={{ justifyContent: "space-between" }}>
      <Text
        as="div"
        sx={{
          fontSize: [1, 1],
          color: "text3",
          padding: 1,
        }}
      >
        Gas price
      </Text>
      <Text
        sx={{
          fontSize: [1, 1],
          color: "text1",
          padding: 1,
        }}
      >
        {avgGasPrice} GWEI
      </Text>
    </Flex>
  </Flex>
);
