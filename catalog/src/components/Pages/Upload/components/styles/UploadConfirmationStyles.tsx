import { Checkbox, Flex, Label, Text } from "theme-ui";
import styles from "../UploadMetadata/UploadMetadata.module.css";

export const StyledRequirement = ({ name, value, onChange, text }) => (
  <Flex sx={{ my: 3, alignItems: "center" }}>
    <Label
      sx={{
        mt: 0,
        mr: 5,
        width: "24px",
        alignItems: "flex-start",
        userSelect: "none",
      }}
    >
      <Checkbox
        name={name}
        value={value}
        onChange={onChange}
        className={styles.metadataCheckbox}
      />
    </Label>

    <Text as="div" color="text3">
      {text}
    </Text>
  </Flex>
);
