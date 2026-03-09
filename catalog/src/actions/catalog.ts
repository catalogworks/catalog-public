// Utils
import * as Sentry from "@sentry/nextjs";
import { Catalog, type Proof } from "@catalogworks/cdk-viem";
import { isValidAddress } from "@/utils/forms";
import { makeRequest, querySquidwardForCnft } from "@/utils/services";
import {
  generateMetadata,
  getMetadataHash,
} from "@/utils/catalog/generateMetadata";

// Constants
import { addresses, type Catalog20220222 } from "@catalogworks/cdk-viem";
import { CATALOG_METADATA_VERSION } from "@/constants/catalog";
import {
  TX_CANCELED_ERR,
  TX_SPED_UP_FAILED_ERR,
  RECORD_IS_BEING_MINTED_ERR,
  PRESS_RECORD_ERR,
} from "@/constants/errors";

// Actions
import { uploadMetadataToFilebase } from "./tracks";

// Types
import type { Dispatch, SetStateAction } from "react";
import type { PublicClient, WalletClient } from "viem";
import {
  GetCnftTokenIdByMintTxDocument,
  type GetCnftTokenIdByMintTxQuery,
  type Uploads,
} from "@/types/__generated__/hasura/types";

const getRoyaltyPayoutAddress = (upload: Uploads): `0x${string}` => {
  if (isValidAddress(upload.royalty_payout_address)) {
    return upload.royalty_payout_address as `0x${string}`;
  }
  return upload.artist.id as `0x${string}`;
};

export const mintCatalogTrack = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  upload: Uploads,
  artistAddress: string,
  setTxHash: Dispatch<SetStateAction<string>> = () => {
    /** nothing */
  },
  setPressing: Dispatch<SetStateAction<boolean>> = () => {
    /** nothing */
  },
  closeSignatureModal: () => void = () => {
    /** nothing */
  },
) => {
  const { content_hash, artist_fee, artist, title, slug, ipfs_hash_audio } =
    upload;
  const formattedMetadata = generateMetadata({
    upload,
    address: artistAddress,
  });
  const metadataHash = getMetadataHash(formattedMetadata);
  const ipfs_hash_metadata = await uploadMetadata(
    JSON.parse(formattedMetadata),
    artist.id,
    slug,
    title,
  );
  // Sets input for royaltyBPS to correct floating point precision
  const royaltyBPS = (artist_fee as number) * 100;
  const tokenData = {
    creator: artist.id as `0x${string}`,
    metadataURI: `ipfs://${ipfs_hash_metadata}`,
    royaltyPayout: getRoyaltyPayoutAddress(upload),
    royaltyBPS,
  };
  const contentData = {
    contentURI: `ipfs://${ipfs_hash_audio}`,
    contentHash: content_hash as `0x${string}`,
  };
  const proof: Proof = await fetchUserProof();

  try {
    // @ts-ignore
    const clg = new Catalog(walletClient, chainId);

    // Check if hash is already being minted
    const isContentHashInRedis = await checkIfContentHashInRedis(content_hash);
    if (isContentHashInRedis) {
      throw RECORD_IS_BEING_MINTED_ERR;
    }

    let nft: { tokenId: string };
    try {
      const { transaction: hash } = await clg.mint(
        tokenData,
        contentData,
        proof,
      );
      closeSignatureModal();
      setTxHash(hash);
      setPressing(true);
      await publicClient.waitForTransactionReceipt({
        hash,
        onReplaced: async (replacement) => {
          if (["cancelled", "replaced"].includes(replacement.reason)) {
            Sentry.captureException(`TX canceled or replaced: ${replacement}`);
            await removeHashFromRedis(content_hash);
            throw TX_CANCELED_ERR;
          }
          if (replacement.reason === "repriced") {
            try {
              nft = await getTokenByMintTx(replacement.transaction.hash);
            } catch (e) {
              console.error(e);
              Sentry.captureException(e);
              throw TX_SPED_UP_FAILED_ERR;
            }
          }
        },
      });
      nft = await getTokenByMintTx(hash);
    } catch (e) {
      if (!e.message.includes("User rejected the request")) {
        await removeHashFromRedis(content_hash);
        throw e;
      }
      console.error("Error minting token: ", e);
      Sentry.captureException(e);
      throw PRESS_RECORD_ERR;
    }

    const insert_track_one = createTrackAndDeleteUpload(
      nft?.tokenId,
      upload,
      ipfs_hash_metadata,
      metadataHash,
    );

    if (nft?.tokenId) {
      await removeHashFromRedis(content_hash);
    }

    return insert_track_one;
  } catch (err) {
    closeSignatureModal();
    console.error({ err });
    Sentry.captureException(err);
    throw err;
  }
};

const uploadMetadata = async (
  metadata: Catalog20220222,
  artistId: string,
  slug: string,
  title: string,
): Promise<string> => {
  const filebaseMetadata = await uploadMetadataToFilebase(
    metadata,
    artistId,
    slug,
    title,
  );
  const ipfs_hash_metadata = filebaseMetadata.hash;
  if (!ipfs_hash_metadata) {
    throw new Error("Could not create an IPFS hash for metadata");
  }

  return ipfs_hash_metadata;
};

const fetchUserProof = async () => {
  const res = await makeRequest({
    url: "/api/getUserProof",
  });

  return res.data;
};

const createTrackAndDeleteUpload = async (
  nft_id: string,
  upload: Uploads,
  ipfs_hash_metadata: string,
  nft_metadata_hash: string,
) => {
  const {
    artist_id,
    artist_fee,
    title,
    description,
    duration,
    slug,
    short_url,
    ipfs_hash_audio,
    ipfs_hash_artwork,
    ipfs_hash_lossy_audio,
    ipfs_hash_lossy_artwork,
    content_hash,
    mime_type,
    track_number,
    project_title,
    project_notes,
  } = upload;

  const { insert_tracks_one } = await makeRequest({
    url: "/api/createTrack",
    method: "POST",
    payload: {
      nft_id,
      artist_id,
      artist_fee,
      title,
      description,
      duration,
      slug,
      short_url,
      ipfs_hash_audio,
      ipfs_hash_artwork,
      ipfs_hash_lossy_audio,
      ipfs_hash_lossy_artwork,
      nft_content_hash: content_hash,
      mime_type,
      nft_metadata_hash,
      ipfs_hash_metadata,
      track_number,
      project_title,
      project_notes,
      version: CATALOG_METADATA_VERSION,
      contract_address: addresses.mainnet.catalog,
    },
  });

  return insert_tracks_one;
};

const getTokenByMintTx = async (
  txHash: string,
): Promise<{ tokenId: string }> => {
  try {
    let attempts = 360;
    while (attempts > 0) {
      const response: GetCnftTokenIdByMintTxQuery = await querySquidwardForCnft(
        GetCnftTokenIdByMintTxDocument,
        { txHash },
      );
      if (response.squidward_.cnft.length === 0) {
        attempts--;
        await new Promise((resolve) => setTimeout(resolve, 2500));
      } else {
        return {
          tokenId: response.squidward_.cnft[0].id,
        };
      }
    }
    throw new Error(`no NFT found for content uri: ${txHash}`);
  } catch (err) {
    Sentry.captureException(err);
    throw err;
  }
};

export const checkIfContentHashInRedis = async (
  contentHash: string,
): Promise<boolean> => {
  try {
    const res = await fetch(`/api/checkContentHashRedis?hash=${contentHash}`);
    const data = await res.json();
    if (data.result === 1 || data.result === "1") {
      return true;
    }
    return false;
  } catch (e) {
    console.error(e);
    Sentry.captureException(e);
  }
};

const removeHashFromRedis = async (contentHash: string): Promise<boolean> => {
  try {
    // Returns number of members removed from set
    const res = await fetch(
      `/api/removeContentHashFromCache?hash=${contentHash}`,
    );
    const data = await res.json();
    if (data.result === 1 || data.resut >= 1) {
      return true;
    }
    return false;
  } catch (e) {
    console.error(e);
    Sentry.captureException(e);
  }
};

export const getRoyaltyPayoutAddressFromExistingCatalogToken = async (
  tokenId: string,
  publicClient: PublicClient,
  chainId: number,
): Promise<string> => {
  try {
    // @ts-ignore
    const clg = new Catalog(publicClient, chainId);
    const royaltyInfo = await clg.fetchRoyaltyPayoutAddress(BigInt(tokenId));
    return royaltyInfo;
  } catch (e) {
    console.error(e);
    Sentry.captureException(e);
    throw e;
  }
};
