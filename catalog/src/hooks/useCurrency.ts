// Hooks
import { useEffect, useState } from "react";
import { useAccount, useBalance, useToken } from "wagmi";

// Constants
import { ETH } from "@/constants/web3/tokens";

// Types
import type { Currency } from "@/types/web3";

type CurrencyAndBalance = {
  currency: Currency;
  balance: {
    decimals: number;
    formatted: string;
    symbol: string;
    value: bigint;
  };
  formattedBalance: string;
};

export const useCurrency = (currencyAddress: string): CurrencyAndBalance => {
  const { address: userId } = useAccount();
  const currencyIsEth = currencyAddress === ETH.address;
  const [currency, setCurrency] = useState(null);
  const address = currencyIsEth ? null : (currencyAddress as `0x${string}`);
  const { data: currency_ } = useToken({ address });
  useEffect(() => setCurrency(currency_ ?? ETH), [currency_]);

  const currencyId = (currencyIsEth ? "" : currencyAddress) as `0x${string}`;
  const { data: balance } = useBalance({
    address: userId as `0x${string}`,
    token: currencyId,
  });

  const shortenedBalance = Number(balance?.formatted)
    ? balance?.formatted.substring(0, 6)
    : "0";
  const formattedBalance = `${shortenedBalance} ${currency?.symbol}`;

  return { currency, balance, formattedBalance };
};
