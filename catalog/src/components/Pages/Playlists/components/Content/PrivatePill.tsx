import { Flex, Image, Text } from "theme-ui";

const PrivatePill = () => {
  return (
    <Flex
      sx={{
        justifyContent: "flex-start",
        alignItems: "center",
        backgroundColor: "surface3",
        borderRadius: "round",
        px: 4,
        py: "7px",
        width: "fit-content",
        mt: [0, 6, 6],
      }}
    >
      <Image
        width={16}
        height={16}
        alt="lock"
        src="/assets/icons/misc/private-light.svg"
        sx={{
          flexShrink: 0,
          pb: "2px",
        }}
      />
      <Text
        sx={{
          color: "text3",
          fontSize: 1,
          fontVariationSettings: `'wght' 500`,
        }}
      >
        Private
      </Text>
    </Flex>
  );
};

export default PrivatePill;
