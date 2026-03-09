import {
  USDC_TRANSFER_WITH_AUTH_ABI,
  usdcDeployments,
} from "../../constants/usdc";
import type { SupportedChainId } from "../../types/chains";
import type { USDCFunctionDataForEngine } from "../../types/usdc";
import { executeWriteContractAndWait } from "./executeAndWait";
import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";

interface WithdrawUSDCArgs {
  fromAddress: `0x${string}`;
  toAddress: `0x${string}`;
  value: string;
  validAfter: string;
  validBefore: string;
  nonce: `0x${string}`;
  v: number;
  r: `0x${string}`;
  s: `0x${string}`;
  chainId: SupportedChainId;
}

export const prepareWithdrawUSDC = ({
  fromAddress,
  toAddress,
  value,
  validAfter,
  validBefore,
  nonce,
  v,
  r,
  s,
  chainId,
}: WithdrawUSDCArgs): ContractWriteRequest => {
  const functionData: USDCFunctionDataForEngine = {
    functionName: "transferWithAuthorization",
    args: [
      fromAddress,
      toAddress,
      BigInt(value),
      BigInt(validAfter),
      BigInt(validBefore),
      nonce,
      v,
      r,
      s,
    ],
    abi: USDC_TRANSFER_WITH_AUTH_ABI,
  };

  return prepareContractWriteForEngine(
    usdcDeployments[chainId],
    functionData,
    chainId,
  );
};

export const withdrawUSDC = async (args: WithdrawUSDCArgs) => {
  const writeContractRequest = prepareWithdrawUSDC(args);
  const txHash = await executeWriteContractAndWait(
    args.fromAddress,
    writeContractRequest,
  );
  return txHash;
};
