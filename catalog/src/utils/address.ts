export function formatAddress(address: string): string {
  return `${address.substring(0, 6)}\u2026`;
}
export function formatAddressWithTrailingChars(address: string): string {
  return `${address.substring(0, 6)}\u2026${address.substring(38)}`;
}
