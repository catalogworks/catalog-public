// Utils
import * as Sentry from "@sentry/nextjs";
import { NextApiRequest, NextApiResponse } from "next";
import { getCnftByContentHash } from "@/utils/catalog";
import { makeGqlRequestApi } from "@/utils/api/services";
import { sha256FromHexString } from "@catalogworks/cdk-viem";
import { redisClient } from "@/utils/api/redis";
import { toBytes, toHex } from "viem";

// GQL
import {
  CREATE_TRACK_DELETE_UPLOAD,
  UPDATE_TRACK_WITH_NFT_ID,
} from "@/gql/mutations";

// Constants
import { CATALOG_METADATA_VERSION } from "@/constants/catalog";
import { addresses } from "@catalogworks/cdk-viem";

// Types
import { GetCnftByContentHashQuery } from "@/types/__generated__/hasura/types";

const metadataHashHandlerIPFS = (inputURI: string): string => {
  if (!inputURI) {
    throw new Error("error getting metadata hash, inputURI is required");
  }

  const ipfsMetadataTokens = inputURI.split("/");

  const catalogMetadataIpfs = ipfsMetadataTokens[2];
  return catalogMetadataIpfs;
};

const metadataHashHandler = (
  inputURI?: string,
  metadataHash?: string,
): string => {
  if (!inputURI && !metadataHash) {
    throw new Error(
      "error getting metadata hash, inputURI or metadataHash is required",
    );
  }

  if (inputURI) {
    // get the metadata hash
    const metadataURI = inputURI.split("/");
    const ipfsHash = metadataURI[metadataURI.length - 1];
    const inputHash = toHex(toBytes(ipfsHash));
    const generatedHash = sha256FromHexString(inputHash);
    return generatedHash;
  }
  if (metadataHash) {
    return metadataHash;
  }
};

const versionHandler = (): string => {
  return CATALOG_METADATA_VERSION;
};

const contractAddressHandler = (): string => {
  return addresses["mainnet"]["catalog"];
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "POST") {
    let nft: GetCnftByContentHashQuery["squidward_"]["cnft"][0];
    const { contentHash, trackId, upload } = req.body;
    try {
      nft = await getCnftByContentHash(contentHash);

      if (nft) {
        // remove contentHash from redis set
        await redisClient.srem("hashes", contentHash);
      }
    } catch (err) {
      return res.status(404).json({
        contentHash,
        message: "not found",
      });
    }
    if (trackId) {
      try {
        const { update_tracks_by_pk } = await makeGqlRequestApi(
          UPDATE_TRACK_WITH_NFT_ID,
          {
            trackId,
            nftId: nft.id,
            contentHash,
          },
          { isAdmin: true },
        );
        return res.json(update_tracks_by_pk);
      } catch (err) {
        Sentry.captureException(err);
        return res.status(422).json(err);
      }
    } else {
      try {
        const nftMetadataHash = metadataHashHandler(nft.metadata_uri);
        const ipfsHashMetadata = metadataHashHandlerIPFS(nft.metadata_uri);
        const metadataVersion = versionHandler();
        const contractAddress = contractAddressHandler();

        const { insert_tracks_one } = await makeGqlRequestApi(
          CREATE_TRACK_DELETE_UPLOAD,
          {
            nft_id: nft.id,
            artist_id: upload.artist_id,
            artist_fee: upload.artist_fee,
            title: upload.title,
            description: upload.description,
            duration: upload.duration,
            slug: upload.slug,
            short_url: upload.short_url,
            ipfs_hash_audio: upload.ipfs_hash_audio,
            ipfs_hash_artwork: upload.ipfs_hash_artwork,
            ipfs_hash_lossy_audio: upload.ipfs_hash_lossy_audio,
            ipfs_hash_lossy_artwork: upload.ipfs_hash_lossy_artwork,
            nft_content_hash: upload.content_hash,
            mime_type: upload.mime_type,
            nft_metadata_hash: nftMetadataHash,
            ipfs_hash_metadata: ipfsHashMetadata,
            track_number: upload.track_number,
            project_title: upload.project_title,
            project_notes: upload.project_notes,
            version: metadataVersion,
            contract_address: contractAddress,
          },
          {
            isAdmin: true,
          },
        );
        return res.json(insert_tracks_one);
      } catch (err) {
        Sentry.captureException(err);
        console.error("Failed to restore nft 💽✍️🛑", {
          err,
          errType: err.type,
        });
        return res.status(422).json(err);
      }
    }
  }
}
