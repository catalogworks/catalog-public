import type { SignatureData } from "../../queries/getTrackDataForId";
import { decodeCR1155TokenConfig, decodeCR1155AlbumConfig } from "./decode";

/**
 * Extracts the payout address from a configuration
 * */
const getPayoutAddressFromEncodedData = (
  encodedData: `0x${string}`,
): `0x${string}` | null => {
  try {
    // attempt to extract as a CR1155TokenConfig
    const tokenConfig = decodeCR1155TokenConfig(encodedData);
    return tokenConfig.artistPayoutAddress;
  } catch (e) {
    // failed, so not a CR1155TokenConfig
    try {
      // attempt to extract as a CR1155AlbumConfig
      const albumConfig = decodeCR1155AlbumConfig(encodedData);
      return albumConfig.fundsRecipient;
    } catch (e) {
      // neither CR1155AlbumConfig | CR1155TokenConfig
      // TODO - add payout update signatures to this
      return null;
    }
  }
};

export const collectPayoutAddressesFromSignatures = (
  signatures: SignatureData[],
): `0x${string}`[] => {
  const payoutAddresses: `0x${string}`[] = [];
  for (const { signed_token_data } of signatures) {
    const payoutAddress = getPayoutAddressFromEncodedData(signed_token_data);
    if (payoutAddress) {
      payoutAddresses.push(payoutAddress);
    }
  }
  return payoutAddresses;
};
