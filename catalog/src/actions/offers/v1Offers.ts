// Utils
import { ZoraMedia } from "@catalogworks/cdk-viem";
import { parseEther, parseUnits } from "viem";

// Types
import type { Squidward_V1_Offer } from "@/types/__generated__/hasura/types";
import type { PublicClient, WalletClient } from "viem";
import type { Currency } from "@/types/web3";

export const acceptOffer = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenId: string,
  offer: Squidward_V1_Offer,
  setters: {
    setAcceptingOffer: (accepting: boolean) => void;
    setAwaitingSignature: (awaiting: boolean) => void;
    setTxHash: (hash: string) => void;
  },
) => {
  const tid = BigInt(tokenId);
  const { setAcceptingOffer, setAwaitingSignature, setTxHash } = setters;
  // @ts-ignore
  const zora = new ZoraMedia(walletClient, chainId);
  const v1Offer = await zora.fetchCurrentBidForBidder(tid, offer.offerer);
  const formattedOffer = {
    ...v1Offer,
    sellOnShare: v1Offer.sellOnShare.value,
  };
  const { transaction: hash } = await zora.acceptBid(tid, formattedOffer);
  setTxHash(hash);
  setAcceptingOffer(true);
  setAwaitingSignature(false);
  await publicClient.waitForTransactionReceipt({ hash });
};

export const createOffer = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenId: string,
  amount: number,
  slice: number,
  currency: Currency,
  offerer: string,
  setters: {
    setAwaitingSignature: (awaitingSignature: boolean) => void;
    setCreatingOffer?: (creatingOffer: boolean) => void;
    setOfferCreated?: (offerCreated: boolean) => void;
    setFillingAsk?: (fillingAsk: boolean) => void;
    setAskFilled?: (askFilled: boolean) => void;
    setTxHash: (hash: string) => void;
  },
) => {
  const {
    setAwaitingSignature,
    setCreatingOffer,
    setOfferCreated,
    setFillingAsk,
    setAskFilled,
    setTxHash,
  } = setters;

  // @ts-ignore
  const zora = new ZoraMedia(walletClient, chainId);
  const offer = {
    amount: parseUnits(amount.toString(), currency.decimals),
    currency: currency.address,
    bidder: offerer, // buyer address
    recipient: offerer, // recipient address (address to receive NFT if offer is accepted)
    sellOnShare: {
      value: parseEther(slice.toString()),
    },
  };

  const { transaction: hash } = await zora.setBid(BigInt(tokenId), offer);
  setTxHash(hash);
  setCreatingOffer ? setCreatingOffer(true) : setFillingAsk(true);
  setAwaitingSignature(false);
  await publicClient.waitForTransactionReceipt({ hash });

  if (setCreatingOffer) {
    setCreatingOffer(false);
    setOfferCreated(true);
  } else {
    setFillingAsk(false);
    setAskFilled(true);
  }
};

export const removeOffer = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenId: string,
  setters: {
    setRemovingOffer: (removing: boolean) => void;
    setOfferRemoved: (removed: boolean) => void;
    setAwaitingSignature: (awaiting: boolean) => void;
    setTxHash: (hash: string) => void;
  },
) => {
  const { setRemovingOffer, setOfferRemoved, setAwaitingSignature, setTxHash } =
    setters;
  // @ts-ignore
  const zora = new ZoraMedia(walletClient, chainId);
  setAwaitingSignature(true);
  const { transaction: hash } = await zora.removeBid(BigInt(tokenId));
  setTxHash(hash);
  setAwaitingSignature(false);
  setRemovingOffer(true);
  await publicClient.waitForTransactionReceipt({ hash });
  setRemovingOffer(false);
  setOfferRemoved(true);
};
