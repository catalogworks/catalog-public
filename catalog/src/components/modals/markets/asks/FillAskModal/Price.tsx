// Components
import { Flex, Label, Text } from "theme-ui";

// Types
type PriceProps = {
  amount: number;
  currencySymbol: string;
};

const Price = ({ amount, currencySymbol }: PriceProps) => (
  <>
    <Label>Price</Label>
    <Flex
      data-testid="price-display"
      sx={{
        alignItems: "center",
        justifyContent: "space-between",
        flexGrow: 1,
        width: "100%",
        backgroundColor: "border1",
        borderRadius: "md",
        border: "1px solid",
        borderColor: "border2",
        height: "56px",
        my: 2,
      }}
    >
      <Text color="text2" sx={{ pl: 5, fontVariationSettings: `'wght' 500` }}>
        {amount}
      </Text>
      <Text color="text2" sx={{ pr: 5, fontVariationSettings: `'wght' 500` }}>
        {currencySymbol}
      </Text>
    </Flex>
  </>
);

export default Price;
