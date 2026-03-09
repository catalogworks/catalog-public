// Components
import { Box, Divider, Flex, Text } from "theme-ui";
import { Tooltip } from "@/components/Tooltips/tooltips";

// Types
import { TooltipType } from "@/types/tooltips";
import { Styles } from "@/types/misc";
type InfoItemRowProps = {
  property: string;
  value: string | JSX.Element;
  tooltipType?: TooltipType;
  showDivider?: boolean;
  styles?: Styles;
};

const InfoItemRow = ({
  property,
  value,
  tooltipType = null,
  showDivider = true,
  styles = null,
}: InfoItemRowProps) => (
  <Box sx={styles} data-testid="info-item-row">
    <Flex sx={{ justifyContent: "space-between" }}>
      <Flex sx={{ alignItems: "center" }}>
        <Text as="div" sx={{ color: "text3", fontSize: [2, 3] }}>
          {property}
        </Text>
        {tooltipType && <Tooltip info={tooltipType} />}
      </Flex>
      <Text as="div" sx={{ fontSize: [2, 3] }}>
        {value}
      </Text>
    </Flex>

    {showDivider && <Divider />}
  </Box>
);

export default InfoItemRow;
