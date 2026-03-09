import { Flex, Text } from "theme-ui";

const StyledInfoItem = ({ property, value, styles = null, color = null }) => (
  <Flex sx={{ flexDirection: "column", ...styles }}>
    <Text as="div" sx={{ color: "text3" }}>
      {property}
    </Text>
    <Text
      as="div"
      sx={{
        fontSize: 5,
        color: color,
        fontVariantNumeric: "tabular-nums",
        fontVariationSettings: `'wght' 400`,
      }}
    >
      {value}
    </Text>
  </Flex>
);

export default StyledInfoItem;
