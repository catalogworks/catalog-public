export const splitSignature = (
  signature: `0x${string}`,
): {
  v: number;
  r: `0x${string}`;
  s: `0x${string}`;
} => {
  // Verify signature length (0x + 130 chars)
  if (signature.length !== 132) {
    throw new Error("Invalid signature length");
  }

  // Remove 0x prefix
  const signatureWithoutPrefix = signature.slice(2);

  // Verify hex format
  if (!/^[0-9a-fA-F]{130}$/.test(signatureWithoutPrefix)) {
    throw new Error("Invalid signature format");
  }

  const r = `0x${signatureWithoutPrefix.slice(0, 64)}` as `0x${string}`;
  const s = `0x${signatureWithoutPrefix.slice(64, 128)}` as `0x${string}`;

  const vHex = `0x${signatureWithoutPrefix.slice(128, 130)}`;
  const v = parseInt(vHex, 16);

  // Verify v value (typically 27 or 28)
  if (v !== 27 && v !== 28) {
    throw new Error("Invalid v value");
  }

  return { v, r, s };
};
