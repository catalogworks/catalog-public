// Components
import { Box, Flex } from "theme-ui";
import StyledInputCaption from "./InputCaption";
import StyledActionButton from "../buttons/ActionButton";

// Types
import { Styles } from "@/types/misc";

interface SwitchLargeProps {
  label: string;
  option1Active: boolean;
  setOption1Active: (active: boolean) => void;
  option1Text: string;
  option2Text: string;
  option1Disabled?: boolean;
  option2Disabled?: boolean;
  caption?: string;
  disabled?: boolean;
  styles?: Styles;
}

const SwitchLarge = ({
  option1Active,
  setOption1Active,
  option1Text,
  option2Text,
  option1Disabled,
  option2Disabled,
  caption,
  disabled,
  styles,
}: SwitchLargeProps) => {
  return (
    <Box>
      <Flex sx={styles}>
        <StyledActionButton
          defaultText={option2Text}
          disabled={disabled || option2Disabled}
          onClick={() => {
            setOption1Active(false);
          }}
          variant={option1Active ? "switchInactive" : "switchActive"}
          styles={{
            borderRadius: "8px 0px 0px 8px",
          }}
        />
        <StyledActionButton
          defaultText={option1Text}
          disabled={disabled || option1Disabled}
          onClick={() => {
            setOption1Active(true);
          }}
          variant={option1Active ? "switchActive" : "switchInactive"}
          styles={{
            borderRadius: "0px 8px 8px 0px",
          }}
        />
      </Flex>

      {caption && <StyledInputCaption text={caption} />}
    </Box>
  );
};

export default SwitchLarge;
