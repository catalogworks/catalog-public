import {
  ARTIST_PURCHASE_IS_ACTIVE,
  NO_EXISTING_CR_CONTRACT_YET,
} from "../../constants/jobErrors";
import { updateTrackSignatureTxHash } from "../../mutations/updateTrackSignatureTxHash";
import type {
  SignatureData,
  TrackAndSignatures,
} from "../../queries/getTrackDataForId";
import {
  acquireAlbumLockForJobId,
  releaseAlbumLock,
} from "../concurrency/acquireLock";
import { CustomError } from "../jobs/jobErrors";
import { decodeCR1155TokenConfig } from "./decode";
import {
  prepareSplitsIfNeeded,
  type PreparedSplitsRequest,
  deployPreparedSplitsIfNeeded,
} from "./deploySplits";
import { multicall } from "./multicall";
import { encodeTokenEditAsMulticall } from "./tokenMintConfiguration";

const extractPayoutAddress = (trackSignature: SignatureData): `0x${string}` => {
  const hexTokenData = trackSignature.signed_token_data;
  const tokenConfig = decodeCR1155TokenConfig(hexTokenData);
  return tokenConfig.artistPayoutAddress;
};

export const setupCRTrack = async ({
  artistId,
  trackAndSignatures,
  useLockIfNeeded,
  jobId,
}: {
  artistId: `0x${string}`;
  trackAndSignatures: TrackAndSignatures;
  useLockIfNeeded: boolean;
  jobId: string;
}) => {
  const { nft_id, chain_id, artist, id, release } = trackAndSignatures;
  const releaseId = release[0]?.id;

  const { cr_contracts } = artist;

  const cr_contract = cr_contracts.find((x) => x.chain_id === chain_id);

  if (!cr_contract) {
    throw new CustomError(NO_EXISTING_CR_CONTRACT_YET, "Missing cr_contract");
  }

  if (!chain_id) {
    throw new Error("eth mainnet track setup not supported");
  }

  try {
    const signatureToRelay = trackAndSignatures.track_signatures.find(
      (sig) => !sig.transaction_hash,
    );
    let preparedSplits: PreparedSplitsRequest | null = null;
    if (signatureToRelay) {
      const artistPayoutAddress = extractPayoutAddress(signatureToRelay);
      if (artistPayoutAddress.toLowerCase() !== artistId.toLowerCase()) {
        preparedSplits = await prepareSplitsIfNeeded(chain_id, [
          artistPayoutAddress,
        ]);
      }
    }

    const needsToRelaySplits = !!preparedSplits?.contractWriteRequest;

    const needsLock =
      (!nft_id && needsToRelaySplits) || (nft_id && signatureToRelay);

    if (needsLock && useLockIfNeeded) {
      // if there is no albumId, then we might trigger token setups, which requires synchronization
      const lockAcquired = await acquireAlbumLockForJobId(releaseId, jobId);

      if (!lockAcquired) {
        // we failed to acquire lock, so there is another album setup coming in for this release at this time
        // failed jobs are automatically retried with a delay of 20s (w/ exponential backoff)
        // NOTE - moveToDelayed causes a "missing lock" error, so we rely on automatic retries here
        throw new CustomError(
          ARTIST_PURCHASE_IS_ACTIVE,
          "album setup is active, delaying",
        );
      }
    }

    const handleSplits = async (splits: PreparedSplitsRequest | null) => {
      if (splits) {
        await deployPreparedSplitsIfNeeded(artist.id, splits);
      }
    };

    if (!nft_id) {
      // case A - track is not on-chain yet, so we need to ensure splits get relayed
      console.log(
        "case a - not on-chain yet, need to ensure splits are relayed tho",
      );
      await handleSplits(preparedSplits);
    } else {
      // case B - track is already on-chain, so we must check if any edits need to be relayed
      console.log(
        "case b - on-chain already, need to ensure edits are relayed",
      );
      const signatureToRelay = trackAndSignatures.track_signatures.find(
        (sig) => !sig.transaction_hash,
      );
      if (signatureToRelay) {
        await handleSplits(preparedSplits);

        const multicalls = [
          encodeTokenEditAsMulticall(BigInt(nft_id), signatureToRelay),
        ];

        // TODO - use direct setTokenMintConfiguration call, which is slightly more gas-efficient
        const txHash = await multicall(
          cr_contract.contract_address,
          chain_id,
          multicalls,
        );

        // update db that we've processed this edit
        await updateTrackSignatureTxHash([
          {
            ...signatureToRelay,
            track_id: id,
            transaction_hash: txHash,
          },
        ]);
      }
    }
  } catch (error) {
    throw error;
  } finally {
    if (useLockIfNeeded) {
      await releaseAlbumLock(releaseId);
    }
  }
};
