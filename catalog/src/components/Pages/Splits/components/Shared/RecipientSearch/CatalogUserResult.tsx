// types
import { Result } from "@/types/splits";

// components
import { Flex, Text } from "theme-ui";
import Avatar from "@/components/Avatar";

interface CatalogUserResultProps {
  suggestion: Result;
}

const CatalogUserResult = ({ suggestion }: CatalogUserResultProps) => {
  const { handle, name, picture_uri, address } = suggestion;
  return (
    <Flex sx={{ alignItems: "center", flexShrink: 0 }}>
      <Avatar size={44} src={picture_uri} userId={address} />
      <Flex
        sx={{
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          ml: 3,
        }}
      >
        <Text sx={{ color: "text", fontWeight: "thin", fontSize: 3 }}>
          {name}
        </Text>
        <Text sx={{ color: "text3", fontSize: 2 }}>@{handle}</Text>
      </Flex>
    </Flex>
  );
};

export default CatalogUserResult;
