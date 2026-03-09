import {
  http,
  createPublicClient,
  type Log,
  parseAbiItem,
  decodeEventLog,
} from "viem";
import { base, baseSepolia } from "viem/chains";
import { CustomError } from "../jobs/jobErrors";
import { FAILED_TO_DECODE_LOGS } from "../../constants/jobErrors";
import type { SupportedChainId } from "../../types/chains";

const MAX_RETRIES = 4;
const BACKOFF_TIME = 2000;

export const getLogsForTransaction = async (
  txHash: `0x${string}`,
  chainId: SupportedChainId,
  retries = 0,
): Promise<Log[]> => {
  try {
    const client = createPublicClient({
      chain: chainId === baseSepolia.id ? baseSepolia : base,
      transport: http(),
    });

    const receipt = await client.getTransactionReceipt({
      hash: txHash,
    });

    return receipt.logs;
  } catch (error) {
    if (retries <= MAX_RETRIES) {
      const timeToSleep = BACKOFF_TIME * (retries + 1) ** 2;
      console.log(
        `Transaction ${txHash} not ready. Retrying in ${timeToSleep}ms`,
      );
      await Bun.sleep(timeToSleep);
      return getLogsForTransaction(txHash, chainId, retries + 1);
    }
    console.error("Error fetching transaction logs:", error);
    throw new CustomError(FAILED_TO_DECODE_LOGS, "failure to decode event");
  }
};

export const extractTokenIdFromMintConfiguration = (log: Log): bigint => {
  try {
    const eventAbi = parseAbiItem(
      "event MintConfigurationUpdated(address indexed releaseContract, uint256 indexed tokenId, (uint96,address) configuration)",
    );

    const decodedLog = decodeEventLog({
      abi: [eventAbi],
      data: log.data,
      topics: log.topics,
    });

    return decodedLog.args.tokenId;
  } catch (error) {
    throw new CustomError(FAILED_TO_DECODE_LOGS, "failure to decode event");
  }
};

export const extractAlbumIdFromMintConfiguration = (log: Log): bigint => {
  const eventAbi = parseAbiItem(
    "event AlbumMintConfigurationUpdated(address indexed releaseContract, uint256 indexed albumId, (uint96,address,uint256[]) configuration)",
  );

  const decodedLog = decodeEventLog({
    abi: [eventAbi],
    data: log.data,
    topics: log.topics,
  });

  return decodedLog.args.albumId;
};

export const extractReferralRewardStatus = (log: Log): boolean => {
  const eventAbi = parseAbiItem(
    "event ReferralRewardToggled(address indexed releaseContract, bool enabled)",
  );

  const decodedLog = decodeEventLog({
    abi: [eventAbi],
    data: log.data,
    topics: log.topics,
  });

  return decodedLog.args.enabled;
};
