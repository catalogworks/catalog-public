import type { CRCState } from "../../queries/getCurrentTokenIdForCRC";
import { prepareTrackTokens } from "./setupTrackTokens";
import { encodeCR1155TokenConfigsForMulticall } from "./multicall";
import type { GetReleaseInfoWithSignaturesResponse } from "../../types/gql/queries/getReleaseInfo";
import { encodeTrackEditsAsMulticalls } from "./tokenMintConfiguration";
import {
  encodeCR1155AlbumConfigForMulticall,
  type AlbumMintConfiguration,
} from "./albumMintConfiguration";
import { CustomError } from "../jobs/jobErrors";
import { UNABLE_TO_MATCH_ALBUM_TOKENS } from "../../constants/jobErrors";

/**
 * Prepares multicalls for setting up the album and tracks in all albums up until the one being purchased
 * */
export const prepareSetupCRAlbumMulticalls = (
  crcState: CRCState,
  trackIdsToSetup: string[],
  albumMintConfiguration: AlbumMintConfiguration | null,
  tracksToEdit?: GetReleaseInfoWithSignaturesResponse["releases_by_pk"]["tracks"],
  releaseId?: string,
) => {
  const tracksToSetup = prepareTrackTokens(trackIdsToSetup, crcState);

  if (tracksToSetup.length < trackIdsToSetup.length) {
    // if we were to continue, we'd end up setting up an album w/o first setting up some of the
    // track tokens.
    throw new CustomError(
      UNABLE_TO_MATCH_ALBUM_TOKENS,
      "unable to match track tokens for album",
    );
  }

  // keep track of every payout address referenced (we will later use this deploy splits)
  const payoutAddresses = tracksToSetup.map(
    (track) => track.tokenConfig.artistPayoutAddress,
  );

  console.log("%s tracks to setup", tracksToSetup.length);
  const multicalls = encodeCR1155TokenConfigsForMulticall(
    tracksToSetup.map((t) => t.tokenConfig),
  );

  if (tracksToEdit) {
    console.log("%s tracks to edit ", tracksToEdit.length);
    const encoded = encodeTrackEditsAsMulticalls(
      tracksToEdit,
      crcState,
      releaseId,
    );
    multicalls.push(...encoded.multicalls);
    payoutAddresses.push(
      ...encoded.mintConfigurations.map((x) => x.fundsRecipient),
    );
  }

  if (albumMintConfiguration) {
    const payoutAddress = albumMintConfiguration.fundsRecipient;
    if (payoutAddress) {
      payoutAddresses.push(payoutAddress);
    }
    const setupAlbumMulticall = encodeCR1155AlbumConfigForMulticall(
      albumMintConfiguration,
    );
    multicalls.push(setupAlbumMulticall);
  }

  return {
    multicalls,
    tracksToSetup,
    payoutAddresses: Array.from(new Set(payoutAddresses)),
  };
};
