import { toHex } from "viem";
import type { SupportedChainId } from "../../types/chains";
import { prepareTransactionWriteForEngine } from "./sendTransaction";
import { executeWriteTransactionAndWait } from "./executeAndWait";
import { getLogsForTransaction } from "./getLogsForTransaction";


/**
 * Executes a 7702 upgrade on an EOA with a signature.
 * @param upgradingAddress EOA to be upgraded
 * @param upgradeSignature signature data for the upgrade
 * @param artistId artistId to submit the upgrade for
 * @param chainId chainId of the EOA to be upgraded
 * @returns the transaction hash of the upgrade
 */
export const submit7702UpgradeWithSignature = async (
    upgradingAddress: `0x${string}`,
    upgradeSignature: {
        address: `0x${string}` | string;
        chainId: `0x${string}` | string;
        nonce: `0x${string}` | string;
        r: `0x${string}` | string;
        s: `0x${string}` | string;
        v: `0x${string}` | string;
        yParity: `0x${string}` | string;
    },
    artistId: `0x${string}`,
    chainId: SupportedChainId,
) => {
    const writeTransactionRequest = prepareTransactionWriteForEngine(
        chainId,
        upgradingAddress,
        "0x",
        "0x00",
        [upgradeSignature]
    );

    const txHash = await executeWriteTransactionAndWait(
        artistId,
        writeTransactionRequest,
    );

    const logs = await getLogsForTransaction(
        txHash,
        chainId
    );

    return txHash;
}