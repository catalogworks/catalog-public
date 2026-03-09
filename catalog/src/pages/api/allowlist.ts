// Allowlist Serverless Function

// This function does the following:
// 1. Fetch all valid artists from the database
// 2. Fetch the current on-chain merkle root
// 3. Generate a merkle tree using the fetched valid artists
// 4. Generate a merkle root from the generated merkle tree
// 5. Check if the current on-chain merkle root matches the generated merkle root
// 6. If the merkle roots match, update the user proofs in the database only if forceMutation query is present, but do not update the on-chain merkle root
// 7. If the merkle roots do not match, update the on-chain merkle root by sending a transaction to the safe relay, after mutating the user proofs in the database
// 8. Return a status message to the client

// Query params
// chainId: number
// forceMutation: boolean

// Headers
// Authorization: Basic :base64(password)

import type { NextApiRequest, NextApiResponse } from "next";
import {
  generateMerkleTree,
  generateMerkleRootFromTree,
  generateMerkleProof,
  type Proof,
  Catalog,
} from "@catalogworks/cdk-viem";
import Safe from "@safe-global/protocol-kit";
import { EthersAdapter } from "@safe-global/protocol-kit";

import { makeGqlRequestApi } from "utils/api/services";
import { UPDATE_USER_PROOF } from "gql/mutations";
import { GET_ALL_ARTISTS } from "gql/queries";
import { ethers, Contract } from "ethers";
import { InfuraProvider, type Provider } from "@ethersproject/providers";
import { Wallet } from "@ethersproject/wallet";
import * as Sentry from "@sentry/nextjs";
import { type PublicClient, createPublicClient, getAddress, http } from "viem";
import { mainnet } from "viem/chains";
import {
  SafeEthersSigner,
  SafeService,
} from "@safe-global/safe-ethers-adapters";

type ProofMap = {
  address: string;
  proof: Proof;
};

type SafeTransactionDetails = {
  confirmations: [
    {
      owner: string;
      submissionDate: string;
      transactionHash: unknown;
      signature: string;
      signatureType: string;
    },
  ];
};

const getChainConfig = async (
  chainId: number,
): Promise<{
  safeServiceUrl: string;
  safeAddress: string;
  infuraId: string;
  chainName: string;
}> => {
  switch (chainId) {
    case 1:
      return {
        safeServiceUrl: "https://safe-transaction-mainnet.safe.global",
        safeAddress: process.env.CATALOG_SAFE_ADDRESS,
        infuraId: process.env.INFURA_ID,
        chainName: "homestead",
      };
    case 5:
      return {
        safeServiceUrl: "https://safe-transaction-goerli.safe.global",
        safeAddress: process.env.CATALOG_SAFE_ADDRESS_GOERLI,
        infuraId: process.env.INFURA_ID,
        chainName: "goerli",
      };
    default:
      throw new Error("Invalid chainId");
  }
};

const getArtists = async (): Promise<string[]> => {
  console.log("Fetching all valid artists...");
  const request = await makeGqlRequestApi(
    GET_ALL_ARTISTS,
    {},
    { isAdmin: true },
  );
  const formatted: [] = request.catalog_users.map((artist: { id: string }) => {
    return artist.id;
  });
  console.log(`success, got ${formatted.length} artists from db ✅ `);
  return formatted;
};

const getCurrentRoot = async (chainId: number): Promise<string> => {
  console.log("Fetching current on-chain merkle root...");

  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http(
      `https://mainnet.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
    ),
  });

  try {
    // @ts-ignore
    const catalog: Catalog = new Catalog(publicClient as PublicClient, chainId);
    const currentRoot = await catalog.fetchMerkleRoot();
    console.log("Current on-chain merkle root: ✅ ", currentRoot);
    return currentRoot;
  } catch (e) {
    Sentry.captureException(e);
    console.error(e);
    return e;
  }
};
const mutateProofs = async (
  proofs: ProofMap[],
  inputUsers: string[],
): Promise<unknown> => {
  console.log("Mutating hasura instance, updating user proofs...");
  const result = inputUsers.forEach(async (userId: string) => {
    const inputProof = proofs.find(
      (proof: ProofMap) => proof.address === userId,
    ).proof.proof;
    const pgLiteral = `{${inputProof.toString()}}`;
    try {
      await makeGqlRequestApi(
        UPDATE_USER_PROOF,
        {
          id: userId.toLowerCase(),
          proof: pgLiteral,
        },
        { isAdmin: true },
      );
    } catch (e) {
      Sentry.captureException(e);
      console.error(e);
      return e;
    }
    return { success: true };
  });
  console.log("Successfully updated user proofs ✅");
  return result;
};

const setupSafe = async (
  chainId: number,
): Promise<{
  safe: Safe;
  safeSigner: SafeEthersSigner;
  catalogSafeInstance: Contract;
  safeService: SafeService;
}> => {
  console.log("setting up safe... ");
  const chainConfig = await getChainConfig(chainId);

  if (!chainConfig.safeAddress || !chainConfig.safeServiceUrl) {
    throw new Error("Error setting up safe config");
  }

  const safeAddress = chainConfig.safeAddress;
  const checkSummedSafeAddress = getAddress(safeAddress);

  const provider: Provider = new InfuraProvider(
    { name: chainConfig.chainName, chainId },
    chainConfig.infuraId,
  );
  const signer = new Wallet(`${process.env.CATALOG_SAFE_KEY}`, provider);

  const ethersAdapter = new EthersAdapter({
    ethers,
    signerOrProvider: signer,
  });

  const safe = await Safe.create({
    ethAdapter: ethersAdapter,
    safeAddress: checkSummedSafeAddress,
  });

  const safeService = new SafeService(chainConfig.safeServiceUrl);

  const safeSigner = await SafeEthersSigner.create(
    // @ts-ignore
    safe, // gnosis fix your types pls
    safeAddress,
    safeService,
    provider,
  );

  const catalogSafeInstance = new Contract(
    "0x0bC2A24ce568DAd89691116d5B34DEB6C203F342",
    ["function updateRoot(bytes32 _newRoot)"],
    safeSigner,
  );

  console.log("safe setup complete ✅");
  return {
    safe,
    safeSigner,
    catalogSafeInstance,
    safeService,
  };
};

//////////////////////////////////////
// ---- MAIN / HANDLER ----        //
/////////////////////////////////////
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const inputChainId = Number(req.query.chainId);
  const inputForceMutation = Boolean(req.query.forceMutation);

  const auth = Buffer.from(
    (req.headers.authorization || "").split(" ")[1] || "",
    "base64",
  ).toString();

  if (!auth || auth !== `:${process.env.ALLOWLIST_AUTH_PASSWORD}`) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }
  if (!inputChainId) {
    return res.status(400).json({
      message: "Missing chainId",
    });
  }

  try {
    const input: string[] = await getArtists();

    console.log("generating tree... ");
    const tree = generateMerkleTree(input);
    const root = generateMerkleRootFromTree(tree);
    const currentOnChainRoot = await getCurrentRoot(inputChainId);

    const proofMap = input.map((address: string) => {
      return {
        address,
        proof: generateMerkleProof(tree, address),
      };
    });
    const result = {
      generatedTree: tree,
      generatedRoot: root,
      generatedProofs: proofMap,
    };

    if (root === currentOnChainRoot) {
      console.log(
        "Merkle root is the same as on-chain root, no need to make tx",
      );
      if (inputForceMutation) {
        console.log(
          "Forcing mutation on hasura instance despite matching roots...",
        );
        const mutateOp = await mutateProofs(proofMap, input);
      }

      return res.status(200).json({
        message: `Generated root: ${root} is the same as on-chain root: ${currentOnChainRoot}, no need to make a transaction. ${
          inputForceMutation ? "forced hasura mutation complete" : ""
        } ~(˘▾˘~) how nice of you to check in! ~(˘▾˘~)`,
        result,
      });
    }
    const mutateOp = await mutateProofs(proofMap, input);
    const { catalogSafeInstance, safeService } = await setupSafe(inputChainId);

    // Create signed transaction, relayed from the connected SafeEthersSigner
    console.log("Creating safe transaction...");
    const relayTx = await catalogSafeInstance.functions.updateRoot(root);

    // Check if transaction relay was sent  and awaiting execution
    const txDetails = await safeService.getSafeTxDetails(relayTx.hash);
    const txDetailsCast = txDetails as SafeTransactionDetails;

    if (txDetailsCast.confirmations) {
      console.log("Transaction confirmed and awaiting execution ✅");
      const responseResult = {
        message: `
        Completed allowlist update. Check Gnosis Safe interface to execute the transaction`,
        generatedTree: tree,
        generatedRoot: root,
        generatedProofs: proofMap,
        mutateOp,
        relayTx,
        confirmation: txDetailsCast.confirmations,
      };
      return res.status(200).json(responseResult);
    }
    return res.status(400).json({
      message:
        " uh oh! stinky! something is wrong with the transaction relay. please try again!",
      relayTx,
    });
  } catch (e) {
    Sentry.captureException(e);
    console.error(e);
    return res.status(500).json({
      message:
        "Internal Server Error. Failed to generate allowlist/perform update. Please retry.",
      error: e,
    });
  }
}
