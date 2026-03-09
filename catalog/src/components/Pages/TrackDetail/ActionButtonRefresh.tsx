import { Button, Flex } from "theme-ui";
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
  </Flex>
);

export const StyledActionButtonRefresh = ({
  onClick,
  disabled = false,
  actionLoading = false,
  loadingText = "",
  defaultText,
  variant = "primary",
  color = null,
  autoFocus = false,
}) => (
  <Button
    onClick={onClick}
    disabled={disabled || actionLoading}
    variant={variant}
    // * from buttons.primary in theme.ts
    sx={{
      mt: [4, 0, 0],
      bg: "text",
      color: "background",
      fontSize: 3,
      fontFamily: "body",
      fontVariationSettings: `'wght' 500`,
      width: ["100%", "30%", "30%"],
      minWidth: "150px",
      height: "56px",
      cursor: "pointer",
      borderRadius: "md",
      transition: "0.1s",
      lineHeight: "1.8em",
      "&:hover:enabled": {
        transform: "scale(1.01)",
      },
      "&:active:enabled": {
        transform: "scale(0.99)",
      },
      "&:focus": {
        outline: "none",
      },
      "&:disabled": {
        opacity: 0.5,
        cursor: "not-allowed",
      },
    }}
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

export default StyledActionButtonRefresh;
