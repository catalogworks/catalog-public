// Components
import StackedAvatars from "@/components/Avatar/StackedAvatars";
import { Flex, Text } from "theme-ui";

// Utils
import { formatAddressWithTrailingChars } from "@/utils/address";

const SplitsListItemRecipientInfo = ({ recipients, recipientsAvatars, id }) => {
  if (!recipientsAvatars || !recipients) {
    return null;
  }
  return (
    <Flex sx={{ width: "100%", textAlign: "left" }}>
      <StackedAvatars avatars={recipientsAvatars} />
      <Flex sx={{ flexDirection: "column", ml: 4 }}>
        <Text>{formatAddressWithTrailingChars(id)}</Text>
        <Text
          sx={{
            color: "text3",
            fontWeight: "thin",
            fontSize: 2,
          }}
        >
          {recipients.length} recipients
        </Text>
      </Flex>
    </Flex>
  );
};

export default SplitsListItemRecipientInfo;
