// Components
import { Flex, Image, Input, Label, Select, Text } from "theme-ui";
import StyledInputCaption from "@/components/styled/inputs/InputCaption";
import Spinner from "@/components/Spinner";

// Hooks
import { useMemo, useState } from "react";

export const StyledAmountInput = ({
  value,
  onChange,
  disabled,
  invalidInput,
  placeholder,
  focused,
  setFocused,
}) => {
  const borderColor = useMemo(
    () => (focused ? "purpleMuted" : invalidInput ? "redMuted" : "border1"),
    [focused, invalidInput],
  );

  return (
    <Input
      data-testid="text-input"
      name="amount"
      type="text"
      autoFocus
      required
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      autoComplete="off"
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      sx={{
        flexGrow: 1,
        width: "auto",
        border: "2px solid",
        borderColor: borderColor,
        borderRadius: "md",
      }}
    />
  );
};

export const StyledCurrencyPicker = ({
  currencySymbol,
  onChange,
  disabled,
  setFocused,
  currencies,
}) => {
  return (
    <>
      {!currencies ? (
        <Spinner />
      ) : (
        <Select
          data-testid="dropdown-picker"
          name="currency"
          defaultValue={currencySymbol || currencies[0].symbol}
          onChange={onChange}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          {currencies.map((token) => (
            <option value={token.symbol} key={token.name}>
              {token.symbol}
            </option>
          ))}
        </Select>
      )}
    </>
  );
};

const StyledAmountAndCurrencyInput = ({
  label = undefined,
  disabled = false,
  currencyDisabled = false,
  amount,
  currencySymbol = undefined,
  invalidInput,
  errorMessage,
  placeholder = "0.0",
  caption = undefined,
  onAmountChange,
  onCurrencyChange,
  currencies,
}) => {
  const [amountFocused, setAmountFocused] = useState(false);
  const [currencyFocused, setCurrencyFocused] = useState(false);
  const showErrorMessage = useMemo(
    () => invalidInput && !amountFocused && !currencyFocused,
    [invalidInput, amountFocused, currencyFocused],
  );

  return (
    <>
      {label && <Label>{label}</Label>}
      <Flex sx={{ alignItems: "center", justifyContent: "flex-end" }}>
        <StyledAmountInput
          value={amount}
          onChange={onAmountChange}
          disabled={disabled}
          invalidInput={showErrorMessage}
          placeholder={placeholder}
          focused={amountFocused}
          setFocused={setAmountFocused}
        />
        <StyledCurrencyPicker
          currencySymbol={currencySymbol}
          onChange={onCurrencyChange}
          disabled={disabled || currencyDisabled}
          setFocused={setCurrencyFocused}
          currencies={currencies}
        />
      </Flex>
      {showErrorMessage && (
        <Flex sx={{ alignItems: "center", mb: 2 }}>
          <Image
            width={20}
            height={20}
            src={"/assets/icons/misc/notice.svg"}
            alt="alert icon"
          />
          <Text as="div" sx={{ color: "red", fontSize: 1, ml: 1, mb: "1px" }}>
            {errorMessage}
          </Text>
        </Flex>
      )}
      {caption && <StyledInputCaption text={caption} />}
    </>
  );
};

export default StyledAmountAndCurrencyInput;
