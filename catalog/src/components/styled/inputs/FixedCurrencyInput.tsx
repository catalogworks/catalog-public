// Components
import { Flex, Input, Label, Text } from "theme-ui";
import StyledInputCaption from "./InputCaption";
import StyledInputError from "./InputError";

// Hooks
import { useMemo, useState } from "react";

const FixedCurrencyInput = ({
  label,
  name,
  value,
  currencySymbol,
  placeholder = "0.0",
  caption = null,
  invalidInput,
  errorMessage,
  disabled = false,
  autoFocus = true,
  onChange,
}) => {
  const [focused, setFocused] = useState(autoFocus);
  const showErrorMessage = useMemo(
    () => !focused && invalidInput,
    [focused, invalidInput],
  );

  const borderColor = useMemo(
    () => (focused ? "purpleMuted" : invalidInput ? "redMuted" : "border1"),
    [focused, invalidInput],
  );

  return (
    <>
      <Label>{label}</Label>

      <Flex
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          flexGrow: 1,
          width: "100%",
          border: "2px solid",
          borderColor: borderColor,
          borderRadius: "md",
          my: 2,
        }}
      >
        <Input
          name={name}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          autoFocus={autoFocus}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          type="text"
          required
          sx={{ border: "none", m: 0 }}
        />
        <Text sx={{ userSelect: "none", color: "text3", pr: 5 }}>
          {currencySymbol}
        </Text>
      </Flex>

      {showErrorMessage && <StyledInputError text={errorMessage} />}
      {caption && <StyledInputCaption text={caption} />}
    </>
  );
};

export default FixedCurrencyInput;
