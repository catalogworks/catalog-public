import type { SupportedChainId } from "../types/chains";

/**
 * utility for converting chainId from string to number
 * */
export const transformChainId = ({
  body,
}: { body: { chainId: string | SupportedChainId } }) => {
  if (typeof body.chainId === "string") {
    body.chainId = Number.parseInt(body.chainId) as SupportedChainId;
  }
};
