// Components
import { Box, Flex, Input, Label } from "theme-ui";
import StyledInputCaption from "./InputCaption";
import StyledInputError from "./InputError";

// Hooks
import { useMemo, useState } from "react";

interface StyledTextInputProps {
  label: string;
  name: string;
  value: string;
  optional?: boolean;
  required?: boolean;
  placeholder?: string;
  caption?: string;
  invalidInput?: boolean;
  disabled?: boolean;
  errorMessage?: string;
  autoFocus?: boolean;
  maxLength?: number;
  minLength?: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const StyledTextInput = ({
  label,
  name,
  value,
  optional,
  required,
  placeholder,
  caption,
  invalidInput,
  disabled,
  errorMessage,
  autoFocus,
  maxLength,
  minLength,
  onChange,
}: StyledTextInputProps) => {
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
      <Flex sx={{ alignItems: "flex-end", verticalAlign: "middle" }}>
        <Label>{label}</Label>
      </Flex>

      <Input
        name={name}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete="off"
        minLength={minLength}
        maxLength={maxLength}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        sx={{
          borderRadius: "md",
          borderColor: borderColor,
          flexGrow: 0.5,
        }}
      />

      {showErrorMessage && errorMessage && (
        <StyledInputError text={errorMessage} />
      )}
      {caption && <StyledInputCaption text={caption} />}
    </Box>
  );
};

export default StyledTextInput;
