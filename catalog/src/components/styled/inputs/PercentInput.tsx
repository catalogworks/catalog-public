// Components
import { Flex, Input, Label, Text } from "theme-ui";
import StyledInputCaption from "./InputCaption";
import StyledInputError from "./InputError";

// Hooks
import React, { useState } from "react";

// Types
import { Styles } from "@/types/misc";

type PercentInputProps = {
  label?: string;
  optional?: boolean;
  name: string;
  value: string;
  placeholder?: string;
  caption?: string;
  invalidInput: boolean;
  disabled?: boolean;
  errorMessage: string;
  autoFocus?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  styles?: Styles;
};

const StyledPercentInput = ({
  label = null,
  optional = false,
  name,
  value,
  placeholder,
  caption = null,
  invalidInput,
  disabled = false,
  errorMessage,
  autoFocus = true,
  onChange,
  styles = null,
}: PercentInputProps) => {
  const [focused, setFocused] = useState(false);
  const showErrorMessage = invalidInput && !focused;
  const borderColor = focused
    ? "purpleMuted"
    : invalidInput
      ? "redMuted"
      : "border1";

  return (
    <Flex sx={{ flexDirection: "column", ...styles }}>
      {label && (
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
      )}

      <Flex
        sx={{
          alignItems: "center",
          border: "2px solid",
          borderColor: borderColor,
          borderRadius: "md",
          fontSize: 3,
          height: "56px",
          my: 2,
          cursor: disabled && "not-allowed",
        }}
      >
        <Input
          data-testid="percent-input"
          aria-label="percent-input"
          name={name}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          autoFocus={autoFocus}
          autoComplete="off"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          sx={{
            border: "none",
            borderColor: "none",
            flexGrow: 0.5,
          }}
        />
        <Text
          sx={{
            color: "text3",
            px: 5,
            fontSize: 4,
          }}
        >
          %
        </Text>
      </Flex>

      {showErrorMessage && <StyledInputError text={errorMessage} />}
      {caption && <StyledInputCaption text={caption} />}
    </Flex>
  );
};

export default StyledPercentInput;
