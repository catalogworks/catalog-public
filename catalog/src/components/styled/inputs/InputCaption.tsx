import { Text } from "theme-ui";

const StyledInputCaption = ({ text }) => (
  <Text as="div" sx={{ color: "text3", fontSize: 1 }}>
    {text}
  </Text>
);

export default StyledInputCaption;
