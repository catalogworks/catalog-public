// Constants
import {
  ENGINE_CONTRACT_WRITE_REQUEST_ERROR,
  ENGINE_IS_DOWN,
  INVALID_ERROR_RESPONSE,
} from "../../constants/jobErrors";
import { ENGINE_BASE_URL } from "../../constants/engine";

// Types
import type { EngineWriteResponse } from "../../types/engine";
import { isAddress, type Abi, type AbiFunction } from "viem";
import type {
  getCR1155FunctionDataForEngine,
  getCRFactoryFunctionDataForEngine,
} from "@catalogworks/cdk-viem/crutils";
import type { getCosignFunctionDataForEngine } from "@catalogworks/cdk-viem/cosignutils";
import type { MultiCallDataForEngine } from "../../types/multicall";
import type { SplitsFunctionDataForEngine } from "../../types/splits";

// Utils
import { getAddress } from "viem";
import { CustomError } from "../jobs/jobErrors";
import { sleep } from "bun";
import type { USDCFunctionDataForEngine } from "../../types/usdc";

export type ContractWriteHeaders = {
  "Content-Type": "application/json";
  "x-backend-wallet-address": `0x${string}`;
  Authorization: string;
};

type CRFunctionDataForEngine =
  | ReturnType<typeof getCRFactoryFunctionDataForEngine>
  | ReturnType<typeof getCR1155FunctionDataForEngine>;

type CosignFunctionDataForEngine = ReturnType<
  typeof getCosignFunctionDataForEngine
>;

type FunctionDataForEngine =
  | CRFunctionDataForEngine
  | CosignFunctionDataForEngine
  | SplitsFunctionDataForEngine
  | USDCFunctionDataForEngine
  | MultiCallDataForEngine;

export interface ContractWriteRequest {
  url: string;
  headers: ContractWriteHeaders;
  body: {
    abi: Abi;
    args: FunctionDataForEngine["args"];
    functionName: FunctionDataForEngine["functionName"];
    txOverrides?: {
      value: string;
    };
  };
}

export interface TransactionWriteRequest {
  url: string;
  headers: ContractWriteHeaders;
  body: {
    toAddress: string | `0x${string}`;
    data: string | `0x${string}`;
    value: string | `0x${string}`;
    authorizationList?: {
      address: `0x${string}` | string;
      chainId: `0x${string}` | string;
      nonce: `0x${string}` | string | number;
      r: `0x${string}` | string;
      s: `0x${string}` | string;
      v: `0x${string}` | string | number;
      yParity: `0x${string}` | string | number;
    }[];
    txOverrides?: {
      value: string;
    };
  };
}

/**
 * Prepares a ContractWriteRequest for the thirdweb/engine
 * */
export const prepareContractWriteForEngine = (
  contractAddress: `0x${string}`,
  functionData: FunctionDataForEngine,
  chainId: number,
): ContractWriteRequest => {
  const checksummedAddress = getAddress(contractAddress);
  const endpoint = `contract/${chainId}/${checksummedAddress}/write`;
  const url = `${ENGINE_BASE_URL}/${endpoint}`;

  const headers: ContractWriteHeaders = {
    "Content-Type": "application/json",
    "x-backend-wallet-address": process.env
      .THIRDWEB_BACKEND_WALLET as `0x${string}`,
    Authorization: `Bearer ${process.env.THIRDWEB_ENGINE_ACCESS_TOKEN}`,
  };

  const { functionName, args } = functionData;
  const body = {
    abi: extractFunctionFromAbi(functionData),
    functionName,
    args,
  };

  // if the functionName is purchaseTokenForRecipient, remove the first item in the args array and add it to txOverrides
  if (functionName === "purchaseTokenForRecipient") {
    const [value, ...args] = body.args;
    body.args = args;
    const inputValue = value as bigint;
    const newBody = {
      ...body,
      txOverrides: {
        value: inputValue.toString(),
      },
    };
    return {
      body: newBody,
      headers,
      url,
    };
  }

  return {
    body,
    headers,
    url,
  };
};

export const prepareTransactionWriteForEngine = (
  chainId: number,
  toAddress: `0x${string}`,
  data: string | `0x${string}`,
  value: string | `0x${string}`,
  authorizationList?: TransactionWriteRequest["body"]["authorizationList"],
): TransactionWriteRequest => {
  const endpoint = `backend-wallet/${chainId}/send-transaction`;
  const url = `${ENGINE_BASE_URL}/${endpoint}`;

  const headers: ContractWriteHeaders = {
    "Content-Type": "application/json",
    "x-backend-wallet-address": process.env
      .THIRDWEB_BACKEND_WALLET as `0x${string}`,
    Authorization: `Bearer ${process.env.THIRDWEB_ENGINE_ACCESS_TOKEN}`,
  };

  const body = {
    toAddress: getAddress(toAddress),
    data,
    value,
    authorizationList,
  };

  return {
    body,
    headers,
    url,
  };
};

interface ErrorResponse {
  error: {
    message: string;
    reason: string;
    statusCode: number;
  };
}

const MAX_RETRIES = 3;
const BACKOFF_TIME = 5000; // 2 seconds (in milliseconds)

/**
 * Sends a ContractWriteRequest to the engine
 * @param request - ContractWriteRequest to send to engine
 * @returns queueId (if successful)
 * */
export const sendContractWriteToEngine = async (
  { url, headers, body }: ContractWriteRequest,
  retries = 0,
): Promise<string> => {
  console.log("engine request url:", url);
  console.log("sending request to engine", safeStringify(body));
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: safeStringify(body),
  });

  if (!res.ok) {
    if (res.status === 400) {
      try {
        const json = (await res.json()) as ErrorResponse;
        if (
          json.error?.message === "INVALID_ARGUMENT" &&
          retries < MAX_RETRIES
        ) {
          console.log("detected engine error (retry=%s)", retries, json.error);
          await sleep(BACKOFF_TIME * (retries + 1) ** 2);
          return await sendContractWriteToEngine(
            { url, headers, body },
            retries + 1,
          );
        }
      } catch (e) {
        throw new CustomError(
          INVALID_ERROR_RESPONSE,
          "Failed to parse error response from engine",
        );
      }
    }
    throw new CustomError(ENGINE_IS_DOWN, "Engine is down");
  }

  const json = (await res.json()) as EngineWriteResponse;

  if (json.error) {
    throw new CustomError(
      ENGINE_CONTRACT_WRITE_REQUEST_ERROR,
      "error returned by engine",
    );
  }

  return json.result.queueId;
};

export const sendTransactionWriteToEngine = async (
  { url, headers, body }: TransactionWriteRequest,
  retries = 0,
): Promise<string> => {
  console.log("engine request url:", url);
  console.log("sending request to engine", body);
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    if (res.status === 400) {
      try {
        const json = (await res.json()) as ErrorResponse;
        if (
          json.error?.message === "INVALID_ARGUMENT" &&
          retries < MAX_RETRIES
        ) {
          console.log("detected engine error (retry=%s)", retries, json.error);
          await sleep(BACKOFF_TIME * (retries + 1) ** 2);
          return await sendTransactionWriteToEngine(
            { url, headers, body },
            retries + 1,
          );
        }
      } catch (e) {
        throw new CustomError(
          INVALID_ERROR_RESPONSE,
          "Failed to parse error response from engine",
        );
      }
    }
    throw new CustomError(ENGINE_IS_DOWN, "Engine is down");
  }
  const json = (await res.json()) as EngineWriteResponse;
  if (json.error) {
    throw new CustomError(
      ENGINE_CONTRACT_WRITE_REQUEST_ERROR,
      "error returned by engine",
    );
  }
  return json.result.queueId;
};

/**
 * extracts a subset of an ABI, filtering by functionName and # of args
 * */
export const extractFunctionFromAbi = ({
  args,
  functionName,
  abi,
}: FunctionDataForEngine): Abi => {
  // TODO - remove once cdk-viem returns action-specific abis
  return (abi as Abi).filter(
    (x) =>
      "name" in x &&
      x.name === functionName &&
      abiArgsMatch(
        args,
        x.inputs,
        functionName === "purchaseTokenForRecipient",
      ),
  ) as Abi;
};

/**
 * safely stringifies a ContractWriteRequest body, converting any BigInts to numbers
 * */
export const safeStringify = (body: ContractWriteRequest["body"]): string => {
  const safeArgs = body.args.map((arg) =>
    typeof arg === "bigint" ? arg.toString() : arg,
  );
  return JSON.stringify({
    ...body,
    args: safeArgs,
  });
};

const abiArgsMatch = (
  args: FunctionDataForEngine["args"],
  abiFunctionInputs: AbiFunction["inputs"],
  isCosignPurchase = false,
) => {
  if (isCosignPurchase) {
    // allow an override for cosign purchase where the first param is msg.value
    // this is hacky and should probably be refined
    if (args.length === 6 && abiFunctionInputs.length === 5) {
      return true;
    }
  }

  if (args.length !== abiFunctionInputs.length) {
    return false;
  }

  for (let i = 0; i < args.length; i++) {
    // TODO - do something less icky, and more comprehensive.
    const arg = args[i];
    const input = abiFunctionInputs[i];
    if (input?.type.includes("int")) {
      if (typeof arg !== "number" && typeof arg !== "bigint") {
        return false;
      }
    } else if (input?.type === "address") {
      if (typeof arg !== "string" || !isAddress(arg)) {
        return false;
      }
    } else if (input?.type === "bytes") {
      if (typeof arg !== "string") {
        return false;
      }
    }
  }
  return true;
};
