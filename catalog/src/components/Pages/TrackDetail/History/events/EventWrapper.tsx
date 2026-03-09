// Components
import { Flex, Image, Text } from "theme-ui";

// Types
import { ReactNode } from "react";
import { Styles } from "@/types/misc";

type EventWrapperProps = {
  text: ReactNode;
  icon: string;
  alt: string;
  date: string;
  styles?: Styles;
};

const EventWrapper = ({ text, icon, alt, date, styles }: EventWrapperProps) => (
  <Flex
    sx={{
      alignItems: ["flex-start", "center"],
      flexDirection: ["column", "row", "row"],
      ...styles,
    }}
  >
    <Image
      sx={{ alignSelf: "flex-start" }}
      alt={alt}
      src={icon}
      variant="recordHistoryIconSquid"
    />
    <Flex sx={{ flexDirection: "column" }}>
      <Text as="div" sx={{ fontSize: [2, 3] }}>
        {text}
      </Text>
      <Text as="div" sx={{ color: "text3", fontSize: [1, 2] }}>
        {date}
      </Text>
    </Flex>
  </Flex>
);

export default EventWrapper;
