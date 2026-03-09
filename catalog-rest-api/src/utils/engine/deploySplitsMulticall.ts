import { encodeFunctionData } from "viem";
import type { SplitsFunctionDataForEngine } from "../../types/splits";
import type { MultiCallDataForEngine } from "../../types/multicall";
import { prepareContractWriteForEngine } from "./sendTransaction";
import { multicallAbi, multicallDeployments } from "../../constants/multicall";
import type { SupportedChainId } from "../../types/chains";

const encodeCalldata = (
  target: `0x${string}`,
  functionData: SplitsFunctionDataForEngine,
) => {
  return {
    target,
    callData: encodeFunctionData({
      abi: functionData.abi,
      functionName: functionData.functionName,
      args: functionData.args,
    }),
  };
};

export const prepareSplitMulticalls = (
  target: `0x${string}`,
  functionDatas: SplitsFunctionDataForEngine[],
  chainId: SupportedChainId,
) => {
  const calls = functionDatas.map((x) => encodeCalldata(target, x));

  const functionData: MultiCallDataForEngine = {
    abi: multicallAbi,
    functionName: "aggregate",
    args: [calls],
  };

  const contractAddress = multicallDeployments[chainId];
  return prepareContractWriteForEngine(
    contractAddress,
    functionData,
    chainId
  );
};

// uses address data for target
export const prepareSplitMulticallsMultipleTargets = (
  targets: `0x${string}`[],
  functionDatas: SplitsFunctionDataForEngine[],
  chainId: SupportedChainId,
) => {
  const calls: Array<{ target: `0x${string}`; callData: `0x${string}` }> = [];
  for (let i = 0; i < targets.length; i++) {
    calls.push(encodeCalldata(targets[i], functionDatas[i]));
  }

  const functionData: MultiCallDataForEngine = {
    abi: multicallAbi,
    functionName: "aggregate",
    args: [calls],
  };

  const contractAddress = multicallDeployments[chainId];
  return prepareContractWriteForEngine(
    contractAddress,
    functionData,
    chainId
  );
};
