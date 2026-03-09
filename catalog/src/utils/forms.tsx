// Constants
import { TRACK_NUMBER_PATTERN } from "@/constants/forms";
import { AMOUNT_PATTERN, PERCENTAGE_PATTERN } from "@/constants/forms";
import { ZERO_ADDR } from "@/constants/web3/web3";

export const requiredLabel = (label: string): React.ReactNode => (
  <span>
    {label} <sup sx={{ color: "primary" }}>*</sup>
  </span>
);

export const isValidAddress = (address: string): boolean => {
  if (!address) return false;
  return (
    address.substring(0, 2) === "0x" &&
    address.length === 42 &&
    address !== ZERO_ADDR
  );
};

export const isValidAmountInput = (amount: string): boolean =>
  AMOUNT_PATTERN.test(amount);

export const isValidPercentageInput = (slice: string): boolean =>
  PERCENTAGE_PATTERN.test(slice);

export const isValidTrackNumberInput = (trackNumber: string) =>
  TRACK_NUMBER_PATTERN.test(trackNumber);
