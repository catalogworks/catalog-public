// Components
import { Flex, Image, Text } from "theme-ui";

// Types
type ShortcutItemProps = {
  img: string;
  alt: string;
  shortcut: string;
};

const ShortcutItem = ({ img, alt, shortcut }: ShortcutItemProps) => (
  <Flex
    sx={{
      flexDirection: "row",
      justifyContent: "space-between",
      height: "28px",
    }}
  >
    <Image src={img} alt={alt} />
    <Text as="div" sx={{ pb: 1, fontSize: 2 }}>
      {shortcut}
    </Text>
  </Flex>
);

export default ShortcutItem;
