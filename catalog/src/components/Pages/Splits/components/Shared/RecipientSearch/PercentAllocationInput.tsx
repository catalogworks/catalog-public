import React from "react";
import { Label, Input, Text } from "theme-ui";

interface PercentAllocationInputProps {
  value: string;
  handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleKeyPress: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  handleBlur: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const PercentAllocationInput = ({
  value,
  handleChange,
  handleKeyPress,
  handleBlur,
}: PercentAllocationInputProps) => {
  return (
    <Label
      sx={{
        alignItems: "center",
        justifyContent: "center",
        px: 4,
        border: "2px solid",
        borderRadius: "md",
        borderColor: "border1",
        width: 100,
        height: 56,
        m: 0,
        "&:focus-within": {
          borderColor: "purpleMuted",
        },
      }}
    >
      <Input
        sx={{
          border: "none",
          textAlign: "right",
          p: 0,
          pr: "2px",
        }}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyPress}
        onBlur={handleBlur}
        placeholder="0.00"
      />
      <Text sx={{ cursor: "text", color: value ? "text" : "text3" }}>%</Text>
    </Label>
  );
};

export default PercentAllocationInput;
