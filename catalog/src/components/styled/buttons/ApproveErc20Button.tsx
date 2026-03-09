import { Flex, Text } from "theme-ui";
import { Tooltip } from "@/components/Tooltips/tooltips";
import StyledActionButton from "./ActionButton";

// Constants
import { APPROVED } from "@/constants/tooltips";

const StyledApproveErc20Button = ({
  onClick,
  disabled,
  actionLoading,
  currencySymbol,
  autoFocus,
  styles = null,
}) => (
  <>
    <StyledActionButton
      onClick={onClick}
      disabled={disabled}
      actionLoading={actionLoading}
      loadingText={"Approving " + currencySymbol}
      defaultText={"Approve " + currencySymbol}
      autoFocus={autoFocus}
      styles={styles}
    />
    <Flex mt={4}>
      <Text as="div" sx={{ color: "text3", fontSize: 1 }}>
        You must allow Catalog to use your {currencySymbol}
        <Tooltip info={APPROVED} />
      </Text>
    </Flex>
  </>
);

export default StyledApproveErc20Button;
