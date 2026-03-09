/* eslint-disable @next/next/no-img-element */
// components
import Avatar from "@/components/Avatar";
import { Flex, Text } from "theme-ui";
//types
import { Result } from "@/types/splits";
interface EnsResultProps {
  suggestion: Result;
}

const EnsResult = ({ suggestion }: EnsResultProps) => {
  const { name, avatar } = suggestion;
  const size = 44;

  return (
    <Flex sx={{ alignItems: "center" }}>
      {avatar ? (
        <img
          alt={`avatar for ${name}`}
          src={avatar}
          sx={{
            minWidth: size,
            minHeight: size,
            maxWidth: size,
            maxHeight: size,
            borderRadius: "round",
          }}
        />
      ) : (
        <Avatar size={size} userId={name} />
      )}
      <Flex
        sx={{
          flexDirection: "column",
          alignItems: "flex-start",
          fontSize: 2,
          textAlign: "left",
          ml: 3,
        }}
      >
        <Text>{name}</Text>
      </Flex>
    </Flex>
  );
};

export default EnsResult;
