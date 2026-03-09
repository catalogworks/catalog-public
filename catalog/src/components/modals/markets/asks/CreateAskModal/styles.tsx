// Components
import { Input } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";

// Types
import { Styles } from "@/types/misc";
import { FormEvent } from "react";
type StyledAmountInputProps = {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled: boolean;
  onFocus: (e: React.FocusEvent<HTMLInputElement>) => void;
  onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
};

export const StyledAmountInput = ({
  value,
  onChange,
  disabled,
  onFocus,
  onBlur,
}: StyledAmountInputProps) => (
  <Input
    name="amount"
    type="text"
    autoFocus
    required
    placeholder="0.0"
    value={value}
    onChange={onChange}
    disabled={disabled}
    onFocus={onFocus}
    onBlur={onBlur}
    sx={{ border: "none", m: 0 }}
  />
);

type StyledSubmitButtonProps = {
  onClick: (e: FormEvent<HTMLFormElement>) => void;
  disabled: boolean;
  awaitingSignature: boolean;
  awaitingText: string;
  creatingAsk: boolean;
  styles?: Styles;
};

export const StyledSubmitButton = ({
  onClick,
  disabled,
  awaitingSignature,
  awaitingText,
  creatingAsk,
  styles = null,
}: StyledSubmitButtonProps) => (
  <StyledActionButton
    onClick={onClick}
    disabled={awaitingSignature || disabled}
    actionLoading={awaitingSignature || creatingAsk}
    loadingText={awaitingText}
    defaultText="Set price"
    styles={styles}
  />
);
