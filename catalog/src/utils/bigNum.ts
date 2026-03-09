// Utils
import { formatUnits } from "viem";
import { formatCommas } from "./misc";

// Types
import { Currency } from "@/types/web3";

// Returns a number with (at most) 4 decimal places
export const formatAmount = (
  amountBigInt: bigint,
  currencyDecimals = 18,
): number => {
  if (!amountBigInt && amountBigInt !== 0n) return null;
  // Convert bigint to its decimal representation
  const decimalString = formatUnits(amountBigInt, currencyDecimals);
  // Convert to a number and round to 4 decimal places
  const numberValue = parseFloat(decimalString);
  // The use of + here is to trim any unnecessary trailing zeros after rounding
  return +numberValue.toFixed(4);
};

export const formatAmountWithSymbol = (
  amount: bigint,
  currency: Currency,
): string =>
  formatCommas(formatAmount(amount, currency?.decimals)) +
  " " +
  (currency ? currency?.symbol : "");
