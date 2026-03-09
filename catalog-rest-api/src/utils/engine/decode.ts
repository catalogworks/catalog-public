import { decodeAbiParameters, parseAbiParameters } from "viem";

// Define the struct type
export type CR1155TokenConfig = {
  artist: `0x${string}`;
  artistPayoutAddress: `0x${string}`;
  contentHash: `0x${string}`;
  uri: string;
  tokenPrice: bigint;
};

// Define the struct type
export type CR1155AlbumConfig = {
  albumPrice: bigint;
  fundsRecipient: `0x${string}`;
  tokenIds: bigint[];
  nonce: bigint;
};

/**
 * decodes a track signature into structured data
 * */
export const decodeCR1155TokenConfig = (
  encodedData: `0x${string}`,
): CR1155TokenConfig => {
  const abiParams = parseAbiParameters(
    "(address artist, address artistPayoutAddress, bytes32 contentHash, string uri, uint256 tokenPrice, uint256 nonce)",
  );

  const [decodedData] = decodeAbiParameters(abiParams, encodedData);

  return {
    artist: decodedData.artist,
    artistPayoutAddress: decodedData.artistPayoutAddress,
    contentHash: decodedData.contentHash,
    uri: decodedData.uri,
    tokenPrice: decodedData.tokenPrice,
  };
};

/**
 * Decodes a CR1155AlbumConfig signature into structured data
 */
export const decodeCR1155AlbumConfig = (
  encodedData: `0x${string}`,
): CR1155AlbumConfig => {
  const abiParams = parseAbiParameters(
    "(uint96 albumPrice, address fundsRecipient, uint256[] tokenIds, uint256 nonce)",
  );
  const [decodedData] = decodeAbiParameters(abiParams, encodedData);

  return {
    albumPrice: decodedData.albumPrice,
    fundsRecipient: decodedData.fundsRecipient,
    tokenIds: decodedData.tokenIds.map((tokenId) => tokenId), // convert to mutable array
    nonce: decodedData.nonce,
  };
};
