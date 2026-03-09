import { Box, Button, Flex, Heading, Label, Message, Text } from "theme-ui";

// Utils
import { requiredLabel } from "utils/forms";

export const StyledHeader = () => (
  <Flex
    sx={{
      width: "100%",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <Heading>Create an account</Heading>
    <Text as="div" variant="forms.caption">
      {requiredLabel()} required
    </Text>
  </Flex>
);

export const StyledWalletInfo = ({ address, openConnectModal }) => (
  <Box my={5}>
    <Label mb={2}>Wallet</Label>
    {address ? (
      <Message
        variant="messages.default"
        sx={{
          fontSize: "15px",
          textAlign: "center",
          px: 3,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "wrap",
        }}
      >
        {address}
      </Message>
    ) : (
      <Button onClick={openConnectModal}>Connect Wallet</Button>
    )}
  </Box>
);
