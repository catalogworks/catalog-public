import { Flex, Text } from "theme-ui";

const StyledBalance = ({ formattedBalance }: { formattedBalance: string }) => (
  <Flex
    data-testid="balance-display"
    sx={{
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: "surface2",
      borderRadius: "md",
      mt: 3,
      height: "56px",
    }}
  >
    <Text
      sx={{
        pl: 5,
        color: "text3",
        fontVariationSettings: `'wght' 400`,
      }}
    >
      Your balance
    </Text>
    <Text
      sx={{
        pr: 5,
        color: "text3",
        fontVariationSettings: `'wght' 400`,
      }}
    >
      {formattedBalance}
    </Text>
  </Flex>
);

export default StyledBalance;
