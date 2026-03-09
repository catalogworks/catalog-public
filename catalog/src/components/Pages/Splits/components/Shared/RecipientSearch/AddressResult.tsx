// types
import { Result } from "@/types/splits";

// components
import Avatar from "@/components/Avatar";
import { Flex, Text } from "theme-ui";

interface AddressResultProps {
  suggestion: Result;
}

const AddressResult = ({ suggestion }: AddressResultProps) => {
  const { address } = suggestion;
  return (
    <Flex sx={{ alignItems: "center" }}>
      <Avatar size={44} userId={address} />
      <Text sx={{ ml: 3 }}>{address}</Text>
    </Flex>
  );
};

export default AddressResult;
