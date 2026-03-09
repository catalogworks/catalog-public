import { Flex, Label, Switch } from "theme-ui";
import { Tooltip } from "@/components/Tooltips/tooltips";

const StyledSwitch = ({ name, label, value, disabled, tooltip, onChange }) => (
  <Flex sx={{ justifyContent: "space-between", alignItems: "flex-end", mb: 5 }}>
    <Flex sx={{ alignItems: "center", pb: "2px" }}>
      <Label mt={0}>{label}</Label>
      {tooltip && <Tooltip info={tooltip} />}
    </Flex>
    <Switch
      id={name}
      name={name}
      checked={value}
      disabled={disabled}
      onChange={onChange}
      sx={{ mt: "-20px" }}
    />
  </Flex>
);

export default StyledSwitch;
