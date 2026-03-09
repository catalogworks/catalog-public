// Components
import { Box, Flex, Textarea, Label, Text } from "theme-ui";
import StyledInputCaption from "./InputCaption";
import StyledInputError from "./InputError";

// Hooks
import { useMemo, useState } from "react";

interface StyledTextAreaProps {
  label: string;
  name: string;
  value: string;
  optional?: boolean;
  placeholder?: string;
  caption?: string;
  invalidInput?: boolean;
  disabled?: boolean;
  errorMessage?: string;
  autoFocus?: boolean;
  rows?: number;
  maxLength?: number;
  minLength?: number;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

const StyledTextArea = ({
  label,
  optional,
  name,
  value,
  placeholder,
  caption,
  invalidInput,
  disabled,
  errorMessage,
  autoFocus,
  rows = 5,
  maxLength,
  minLength,
  onChange,
}: StyledTextAreaProps) => {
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
        {optional && (
          <Text
            sx={{
              color: "text2",
              ml: 2,
              mb: "1px",
              fontSize: 1,
            }}
          >
            (optional)
          </Text>
        )}
      </Flex>

      <Textarea
        name={name}
        rows={rows}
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
          width: "100%",
          borderRadius: "md",
          borderColor: borderColor,
          flexGrow: 0.5,
          minHeight: "56px",
          maxWidth: "100%",
          minWidth: "100%",
        }}
      />

      {showErrorMessage && <StyledInputError text={errorMessage} />}
      {caption && <StyledInputCaption text={caption} />}
    </Box>
  );
};

export default StyledTextArea;
