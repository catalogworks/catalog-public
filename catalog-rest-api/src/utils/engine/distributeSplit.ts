import type { SplitConfig, SplitDistribution, SplitsCreation, SplitsFunctionDataForEngine } from "../../types/splits";
import { splitV2ABI, splitV2Deployments } from "../../constants/splits";
import type { ContractWriteRequest } from "./sendTransaction";
import type { SupportedChainId } from "../../types/chains";
import { prepareSplitMulticalls, prepareSplitMulticallsMultipleTargets } from "./deploySplitsMulticall";
import { executeWriteContractAndWait } from "./executeAndWait";
import { toValidatedSplitConfig } from "./deploySplits";



const prepareSplitDistribution = (split: SplitsCreation, token: `0x${string}`, distributor: `0x${string}`): SplitDistribution => {
    return {
        split: split.split,
        token,
        distributor,
        transaction_hash: null,
    }
}

export const prepareSplitsDistribution = (splits: SplitsCreation[], token: `0x${string}`, distributor: `0x${string}`): { distribution: SplitDistribution[], addresses: Array<`0x${string}`> } => {
    const splitsDistribution = splits.map((split) => prepareSplitDistribution(split, token, distributor));
    const splitAddresses = splits.map((split) => split.split_address);
    return { distribution: splitsDistribution, addresses: splitAddresses };
}

const prepareSplitFunctionData = (split: SplitDistribution) => {
    const validatedSplitConfig = toValidatedSplitConfig(split.split);
    const functionData: SplitsFunctionDataForEngine = {
        functionName: "distribute",
        args: [
            validatedSplitConfig,
            split.token,
            split.distributor
        ],
        abi: splitV2ABI
    }

    return functionData;
}

const prepareSplitsFunctionData = (splits: SplitDistribution[]) => {
    const splitsToDistribute = splits.filter((x) => !x.transaction_hash);
    const functionData: SplitsFunctionDataForEngine[] = [];
    for (const split of splitsToDistribute) {
        functionData.push(prepareSplitFunctionData(split));
    }
    return functionData;
}

export const prepareSplitsForMulticall = (
    splits: SplitDistribution[],
    addresses: Array<`0x${string}`>,
    chainId: SupportedChainId,
) => {
    const splitWrites = prepareSplitsFunctionData(splits);
    if (splitWrites.length === 0) {
        // no split distributions to relay
        return null;
    }
    return prepareSplitMulticallsMultipleTargets(
        addresses,
        splitWrites,
        chainId,
    );
}

export interface SplitContractWrite {
    contractWriteRequest: ContractWriteRequest;
    split: SplitDistribution;
}

export const distributeSplits = async (
    recipientId: `0x${string}`,
    chainId: SupportedChainId,
    splits: SplitDistribution[],
    splitAddresses: Array<`0x${string}`>,
) => {
    const contractWriteRequest = prepareSplitsForMulticall(
        splits,
        splitAddresses,
        chainId,
    )

    if (!contractWriteRequest) {
        return;
    }

    const txId = await executeWriteContractAndWait(
        recipientId,
        contractWriteRequest,
    )
    console.log(`Distribute splits txId: ${txId}`);

    for (const split of splits) {
        split.transaction_hash = txId;
    }

    return splits;
}

