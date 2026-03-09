import type { SignatureData } from "../src/queries/getTrackDataForId";
import type { ContractWriteHeaders } from "../src/utils/engine/sendTransaction";
import { zeroAddress } from "viem";
import { baseSepolia } from "viem/chains";
import type { CRCState } from "../src/queries/getCurrentTokenIdForCRC";

export const ENGINE_HEADERS: ContractWriteHeaders = {
  "Content-Type": "application/json",
  "x-backend-wallet-address": process.env
    .THIRDWEB_BACKEND_WALLET as `0x${string}`,
  Authorization: `Bearer ${process.env.THIRDWEB_ENGINE_ACCESS_TOKEN as string}`,
};

export const TOKEN_SIGNATURE_1: SignatureData = {
  signed_token_data:
    "0x000000000000000000000000000000000000000000000000000000000000002000000000000000000000000045fc43177eb8d9105d28d13ce95133845a7d163f000000000000000000000000b567b28339ebf734a88836e033d1c9d134df26a22214aebb56a5e98f476b573c35a17081ef38c1b443d52953f4757a33a2f43f2b00000000000000000000000000000000000000000000000000000000000000c000000000000000000000000000000000000000000000000000000000000f42400000000000000000000000000000000000000000000000000000000000000241000000000000000000000000000000000000000000000000000000000000003161723a2f2f36555365444363507775766d356a6275584b6a50757336634d4553643777794b48726163506e686873464538000000000000000000000000000000",
  signature: "0x1234",
};
export const TOKEN_SIGNATURE_2: SignatureData = {
  signed_token_data:
    "0x000000000000000000000000000000000000000000000000000000000000002000000000000000000000000045fc43177eb8d9105d28d13ce95133845a7d163f000000000000000000000000c4adfd0b3925547b6f8bde9cce25bd5f9e261d31958998507858b6d1c961aa144d5d3c540c89acc375c0d03ff3022343a4a3c31f00000000000000000000000000000000000000000000000000000000000000c000000000000000000000000000000000000000000000000000000000000f4240000000000000000000000000000000000000000000000000000000000000023d000000000000000000000000000000000000000000000000000000000000003161723a2f2f444e744e526b42374467576b5779756f577433414a4b616a37695a3844784a47624353564869466743726b53000000000000000000000000000000",
  signature: "0x1234",
};

export const ALBUM_SIGNATURE_1: SignatureData = {
  signed_token_data:
    "0x000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000f4240000000000000000000000000b8f3f2ea18369d5da10ecdbba149df44a3ccd5c100000000000000000000000000000000000000000000000000000000000000800000000000000000000000000000000000000000000000000000000000000240000000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000be00000000000000000000000000000000000000000000000000000000000000bf00000000000000000000000000000000000000000000000000000000000000c000000000000000000000000000000000000000000000000000000000000000c1",
  signature: "0x1234",
};

export const ALBUM_SIGNATURE_2: SignatureData = {
  signed_token_data:
    "0x000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000f4240000000000000000000000000aad2a6d47ad08fe67d54c5ad51f6c07bcd96b78c00000000000000000000000000000000000000000000000000000000000000800000000000000000000000000000000000000000000000000000000000000230000000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000b500000000000000000000000000000000000000000000000000000000000000b6",
  signature: "0x1234",
};

export const createCR1155AlbumConfig = (
  tokenIds: number[],
  nonce: number,
): CRCState["releases"][0]["album_mint_configurations"][0]["signed_token_data_json"] => {
  return {
    types: {
      CR1155AlbumConfig: [
        { name: "albumPrice", type: "uint96" },
        { name: "fundsRecipient", type: "address" },
        { name: "tokenIds", type: "uint256[]" },
        { name: "nonce", type: "uint256" },
      ],
      CR1155SetupConfig: [
        { name: "artist", type: "address" },
        { name: "operator", type: "address" },
        { name: "contractURI", type: "string" },
        { name: "name", type: "string" },
        { name: "nonce", type: "uint256" },
      ],
      CR1155TokenConfig: [
        { name: "artist", type: "address" },
        { name: "artistPayoutAddress", type: "address" },
        { name: "contentHash", type: "bytes32" },
        { name: "uri", type: "string" },
        { name: "tokenPrice", type: "uint256" },
        { name: "nonce", type: "uint256" },
      ],
      CR1155UpdateMintConfig: [
        { name: "pricePerToken", type: "uint96" },
        { name: "fundsRecipient", type: "address" },
        { name: "tokenId", type: "uint256" },
        { name: "nonce", type: "uint256" },
      ],
      CR1155MintTokenAdminConfig: [
        { name: "recipient", type: "address" },
        { name: "tokenId", type: "uint256" },
        { name: "amount", type: "uint256" },
        { name: "data", type: "bytes" },
        { name: "nonce", type: "uint256" },
      ],
      CR1155ReferralRewardConfig: [
        { name: "enableReferralRewards", type: "bool" },
        { name: "nonce", type: "uint256" },
      ],
      CR1155UpdateTokenURIConfig: [
        { name: "tokenId", type: "uint256" },
        { name: "uri", type: "string" },
        { name: "nonce", type: "uint256" },
      ],
      CR1155UpdatePayoutAddressConfig: [
        { name: "newPayoutAddress", type: "address" },
        { name: "isAlbum", type: "bool" },
        { name: "id", type: "uint256" },
        { name: "nonce", type: "uint256" },
      ],
    },
    domain: {
      name: "CRDelegator",
      chainId: 84532,
      version: "1",
      verifyingContract: "0x79A658E861d078a598d0233aB38a5134abCEce90",
    },
    account: "0x45FC43177EB8D9105d28d13Ce95133845a7D163F",
    message: {
      nonce,
      tokenIds,
      albumPrice: 1000000,
      fundsRecipient: "0x45FC43177EB8D9105d28d13Ce95133845a7D163F",
    },
    primaryType: "CR1155AlbumConfig",
  };
};

const DEFAULT_TRACK_SIGNATURE: {
  transaction_hash?: `0x${string}` | null;
  signature: `0x${string}`;
  signed_token_data: `0x${string}`;
} = {
  transaction_hash: null,
  signature:
    "0xe9b0e855b9b338cb4db061293abc13f6a690bb19a5233af2b159a9d6cc98a1b718dab8d779a56025f8615200ff04a30228016433bf962ea0021c83412257f0ad1b" as `0x${string}`,
  signed_token_data:
    "0x000000000000000000000000000000000000000000000000000000000000002000000000000000000000000045fc43177eb8d9105d28d13ce95133845a7d163f00000000000000000000000045fc43177eb8d9105d28d13ce95133845a7d163f0cbefc06adfa865937ed6bc11de92e6f6992aa2f3f080c1d66831522af81e36e00000000000000000000000000000000000000000000000000000000000000c000000000000000000000000000000000000000000000000000000000000f42400000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000003061723a2f2f4656434e79595438537931686a5254513471476d546f424346544775754a765574584b496a316a4a79547700000000000000000000000000000000" as `0x${string}`,
};

export const createTrack = (
  nft_id: string | null,
  id: string,
  payout_address: `0x${string}` = zeroAddress,
  track_signature = DEFAULT_TRACK_SIGNATURE,
): CRCState["releases"][0]["tracks"][0] => {
  return {
    track: {
      nft_id,
      contract_address: "0x79a658e861d078a598d0233ab38a5134abcece90",
      id,
      artist_id: "0x45fc43177eb8d9105d28d13ce95133845a7d163f",
      artist_fee: 10,
      title: "A1",
      duration: 8.464,
      slug: "a1-1724188246",
      short_url: "a1",
      arweave_tx_id_artwork: "ar://4iXwVmHXIhN_IHWbd4HAQ45gwUyNCgbjZgZJ3QER_xo",
      arweave_tx_id_lossless_audio:
        "ar://s4Gn20sNV51Ah94JmJuTWrExPp3sRvMRYpBOIM22kR4",
      arweave_tx_id_compressed_audio:
        "ar://UKmDTDm21y8wC6Ynn3KC_Xp-b1DeVJfymTcx0W7mu78",
      arweave_tx_id_metadata:
        "ar://FVCNyYT8Sy1hjRTQ4qGmToBCFTGuuJvUtXKIj1jJyTw",
      mime_type: "audio/x-wav",
      version: "catalog-20220222",
      payout_address,
      chain_id: baseSepolia.id,
      track_signatures: [track_signature],
    },
  };
};

export const createAlbumMintConfiguration = (
  signature: `0x${string}`,
  signed_token_data: `0x${string}`,
  tokenIds: number[],
  nonce: number,
) => {
  return {
    max_token_id: 1,
    signature,
    signed_token_data,
    signed_token_data_json: createCR1155AlbumConfig(tokenIds, nonce),
  };
};

export const createRelease = (
  id: string,
  title: string,
  tokenIds: number[],
  nonce: number,
  tracks: CRCState["releases"][0]["tracks"],
) => {
  return {
    id,
    title,
    album_mint_configurations: [
      createAlbumMintConfiguration("0x1", "0x2", tokenIds, nonce),
    ],
    tracks,
  };
};

export const squidward_: CRCState["squidward_"] = {
  cr_token_aggregate: {
    aggregate: {
      max: {
        token_index: null,
      },
    },
  },
};
