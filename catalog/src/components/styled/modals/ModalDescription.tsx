// Components
import { Text } from "theme-ui";

// Types
import { Styles } from "@/types/misc";
type StyledModalDescriptionProps = {
  text: string | JSX.Element;
  styles?: Styles;
};

const StyledModalDescription = ({
  text,
  styles = null,
}: StyledModalDescriptionProps) => (
  <Text data-testid="modal-desc" as="div" sx={{ mb: 5, ...styles }}>
    {text}
  </Text>
);

export default StyledModalDescription;
