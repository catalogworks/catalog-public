export const generateUUID = () => {
  let d = new Date().getTime(),
    d2 = (performance && performance.now && performance.now() * 1000) || 0;
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    let r = Math.random() * 16;
    if (d > 0) {
      r = ((d + r) % 16) | 0;
      d = Math.floor(d / 16);
    } else {
      r = ((d2 + r) % 16) | 0;
      d2 = Math.floor(d2 / 16);
    }
    return (c == "x" ? r : (r & 0x7) | 0x8).toString(16);
  });
};

export const getEtherscanUrlForNft = (
  contractAddress: string,
  tokenId: string,
): string => `https://etherscan.io/nft/${contractAddress}/${tokenId}`;

export const formatCommas = (num: number, digits = 4): string => {
  if (num === 0) return "0";

  // Format the number with commas (may have unnecessary trailing zeros)
  const formatted = Intl.NumberFormat(undefined, {
    maximumFractionDigits: digits,
  }).format(num);

  // Remove trailing zeros after a decimal point and any unnecessary dot
  return formatted.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
};

export const getChainId = (chainId: number): number =>
  process.env.NODE_ENV === "production"
    ? 1
    : process.env.NODE_ENV === "development"
      ? 1337
      : chainId;
