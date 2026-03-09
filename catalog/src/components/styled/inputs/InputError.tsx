import { Flex, Image, Text } from "theme-ui";
import { useMemo } from "react";

const StyledInputError = ({ text, large = false, styles = null }) => {
  const iconSize = useMemo(() => (large ? 24 : 18), [large]);
  return (
    <Flex sx={{ alignItems: "center", mb: 2, ...styles }}>
      <Image
        width={iconSize}
        height={iconSize}
        alt="notice"
        src={"/assets/icons/misc/notice.svg"}
        sx={{
          pt: "2px",
        }}
      />
      {/* <Text as="div" sx={{ color: 'red', fontSize: large ? 2 : 1, ml: 2 }}> */}
      <Text as="div" sx={{ color: "red", fontSize: 2, ml: 2 }}>
        {text}
      </Text>
    </Flex>
  );
};

export default StyledInputError;
