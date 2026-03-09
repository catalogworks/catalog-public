// Components
import { Box, Field, Label, Link, Message, Text } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";

// Utils
import { requiredLabel } from "utils/forms";

// Constants
import { UNISWAP_WETH_WRAPPER } from "@/constants/links";

export const StyledSettings = ({ onSubmit, children }) => (
  <Box
    as="form"
    autoComplete="off"
    onSubmit={onSubmit}
    sx={{ py: [6, 7], maxWidth: 500, width: "100%", px: 6 }}
  >
    {children}
  </Box>
);

export const StyledWethLink = () => (
  <Box sx={{ position: "absolute", mt: 2, top: 7, right: 4 }}>
    <Link href={UNISWAP_WETH_WRAPPER} target="_blank">
      <Text
        as="div"
        sx={{
          fontSize: [1, 1],
          border: "1px solid",
          borderRadius: "sm",
          bg: "#1A1A1A",
          userSelect: "none",
          color: "text3",
          p: "5px 16px 6px 16px",
          borderColor: "border1",
          "&:hover": {
            color: "text",
            bg: "surface3",
          },
          "&:active": {
            opacity: 0.8,
          },
        }}
      >
        ETH ⇄ WETH CONVERTER
      </Text>
    </Link>
  </Box>
);

export const StyledDisplayNameInput = ({ value, onChange, disabled }) => (
  <Field
    label={requiredLabel("Display name")}
    name="name"
    required
    value={value}
    onChange={onChange}
    disabled={disabled}
    autoComplete="__away"
  />
);

export const StyledHandleInput = ({ value, onChange, disabled }) => (
  <Field
    label={requiredLabel("Handle")}
    name="handle"
    required
    value={value}
    onChange={onChange}
    disabled={disabled}
    autoComplete="off"
  />
);

export const StyledEmailInput = ({ value, onChange, disabled }) => (
  <Field
    label={"Email"}
    type="email"
    name="email"
    value={value}
    onChange={onChange}
    disabled={disabled}
    required
  />
);

export const StyledSaveButton = ({ onClick, disabled, actionLoading }) => (
  <StyledActionButton
    type="submit"
    onClick={onClick}
    disabled={disabled}
    actionLoading={actionLoading}
    loadingText="Saving"
    defaultText="Save"
  />
);

export const StyledWalletAddress = ({ address }) => (
  <Box my={5}>
    <Label>Wallet address</Label>
    <Message
      sx={{
        fontSize: "15px",
        textAlign: "center",
        px: 3,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "wrap",
      }}
      variant="messages.default"
    >
      {address}
    </Message>
  </Box>
);
