// Components
import { Box, Select, Label } from "theme-ui";
import StyledInputCaption from "./InputCaption";
import StyledInputError from "./InputError";

// Hooks
import { useMemo, useState } from "react";

interface StyledSelectProps {
  label: string;
  name: string;
  value: string;
  options: string[];
  caption?: string;
  invalidInput?: boolean;
  disabled?: boolean;
  errorMessage?: string;
  autoFocus?: boolean;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const StyledSelect = ({
  label,
  name,
  value,
  options,
  caption,
  invalidInput,
  disabled,
  errorMessage,
  autoFocus,
  onChange,
}: StyledSelectProps) => {
  const [focused, setFocused] = useState(false);
  const borderColor = useMemo(
    () => (focused ? "purpleMuted" : invalidInput ? "redMuted" : "border1"),
    [focused, invalidInput],
  );
  const showErrorMessage = useMemo(
    () => invalidInput && !focused,
    [invalidInput, focused],
  );

  return (
    <Box>
      <Label mb={2}>{label}</Label>

      <Select
        name={name}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={onChange}
        sx={{
          width: "100%",
          mx: 0,
          borderRadius: "md",
          borderColor: borderColor,
          flexGrow: 0.5,
        }}
      >
        {options.map((option) => (
          <option value={option} key={option}>
            {option}
          </option>
        ))}
      </Select>

      {showErrorMessage && <StyledInputError text={errorMessage} />}
      {caption && <StyledInputCaption text={caption} />}
    </Box>
  );
};

export default StyledSelect;
