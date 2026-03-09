import { CR1155_CONTRACT_SETUP_DECODE_FAILURE } from "../../constants/jobErrors";
import { decodeAbiParameters, parseAbiParameters } from "viem";
import { CustomError } from "../jobs/jobErrors";

export const decodeCR1155SetupConfig = (signedHexData: `0x${string}`) => {
  try {
    // Specific parsing for ABI-encoded data with dynamic types
    const decoded = decodeAbiParameters(
      parseAbiParameters("(address,address,string,string,uint256)"),
      signedHexData,
    );

    const [artist, operator, contractURI, name, nonce] = decoded[0];

    return {
      artist,
      operator,
      contractURI,
      name,
      nonce,
    };
  } catch (error) {
    throw new CustomError(
      CR1155_CONTRACT_SETUP_DECODE_FAILURE,
      "Failed to decode CR1155SetupConfig",
    );
  }
};
