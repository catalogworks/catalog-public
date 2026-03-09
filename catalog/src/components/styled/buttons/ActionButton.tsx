import { Button, Flex } from "theme-ui";
// import SwitchTransition from 'components/transitions/SwitchTransition'
import Spinner from "@/components/Spinner";

const StyledActionText = ({
  actionLoading,
  loadingText,
  defaultText,
  color,
  darkSpinner = false,
  small = false,
}) => (
  <Flex sx={{ alignItems: "center", justifyContent: "center", color: color }}>
    {/* <SwitchTransition tKey={actionLoading + loadingText + defaultText} speed={90}> */}
    {actionLoading ? (
      <>
        {loadingText}{" "}
        <Spinner
          size={small ? 20 : 22}
          styles={{ ml: small ? 1 : 3 }}
          dark={darkSpinner}
        />
      </>
    ) : (
      defaultText
    )}
    {/* </SwitchTransition> */}
  </Flex>
);

export const StyledActionButton = ({
  onClick,
  disabled = false,
  actionLoading = false,
  loadingText = "",
  defaultText,
  variant = "primary",
  color = null,
  styles = null,
  autoFocus = false,
}) => (
  <Button
    onClick={onClick}
    disabled={disabled || actionLoading}
    variant={variant}
    sx={styles}
    autoFocus={autoFocus}
    data-testid="styled-btn"
    color={color}
    role="button"
  >
    <StyledActionText
      actionLoading={actionLoading}
      loadingText={loadingText}
      defaultText={defaultText}
      color={color}
      darkSpinner={variant === "primary" || variant === "primarySmall"}
      small={
        variant === "primarySmall" ||
        variant === "textButton" ||
        variant === "secondarySmall"
      }
    />
  </Button>
);

export default StyledActionButton;
