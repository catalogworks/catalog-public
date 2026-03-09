import Irys from "@irys/sdk";
import { alertDiscordForLowBalance } from "../utils/discord";
import type BigNumber from "bignumber.js";
import { CustomError } from "../utils/jobs/jobErrors";
import { ERROR_FUNDING_ARWEAVE } from "../constants/jobErrors";
import { privateKeyToAddress } from "viem/accounts";

const getIrysNetwork = (isDev: boolean) =>
  isDev ? process.env.IRYS_NODE_URL : process.env.IRYS_MAINNET_NODE_URL;

const getIrysProvider = (isDev: boolean) =>
  isDev ? process.env.IRYS_PROVIDER_URL : process.env.IRYS_MAINNET_PROVIDER_URL;

export const getIrys = async (isDev: boolean) => {
  const network = getIrysNetwork(isDev);
  const providerUrl = getIrysProvider(isDev);
  const key = process.env.PRIVATE_KEY_ARWEAVE;
  const token = "ethereum";

  console.log(
    "Arweave Wallet Address:",
    privateKeyToAddress(key as `0x${string}`),
  );

  const irys = new Irys({
    network, // mainnet or devnet
    token, // Token used for payment
    key,
    config: { providerUrl }, // Optional provider URL, only required when using Devnet
  });
  return irys;
};

export const getIrysBalance = async (irys: Irys) => {
  const balance = await irys.getLoadedBalance();

  console.log("node balance (atomic) = ", balance);
  const convertedBalance = irys.utils.fromAtomic(balance);
  console.log("node balance (converted) = ", convertedBalance);
  return convertedBalance;
};

export const fundNode = async (irys: Irys) => {
  console.log("funding irys node with 0.1 eth");
  try {
    const fundTx = await irys.fund(irys.utils.toAtomic(0.1));
    console.log(
      `Successfully funded ${irys.utils.fromAtomic(fundTx.quantity)} ${
        irys.token
      }`,
    );
  } catch (e) {
    console.log("Error uploading data ", e);
  }
};

export const fundNodeInputAmount = async (
  irys: Irys,
  atomicAmount: BigNumber,
  multipier?: number | undefined,
) => {
  console.log("funding irys node with 0.1 eth", atomicAmount);
  try {
    const fundTx = await irys.fund(atomicAmount, multipier);
    console.log(
      `Successfully funded ${irys.utils.fromAtomic(fundTx.quantity)} ${
        irys.token
      }`,
    );
  } catch (e) {
    console.log("Error uploading data ", e);
    throw new CustomError(
      ERROR_FUNDING_ARWEAVE,
      `error funding node ${irys.utils.fromAtomic(atomicAmount)} ETH`,
    );
  }
};

export const checkIrysBalanceAndFundInputPrice = async (
  irys: Irys,
  config: {
    networkName: string;
    alertDiscord: boolean;
  },
) => {
  const balance = await getIrysBalance(irys);
  console.log("checked balance for arweave = ", balance);
  const threshold = 0.05;
  if (Math.abs(Number(balance.toFixed())) <= threshold) {
    console.log(`node balance of ${balance} is below threshold`);
    if (config.alertDiscord) {
      await alertDiscordForLowBalance(balance.toFixed(4), config.networkName);
    }
  } else {
    console.log(
      `node balance of ${balance} is above threshold of ${threshold}`,
    );
  }
};
