import { getAddress, type Address } from "viem";
import type { CRCState } from "../../queries/getCurrentTokenIdForCRC";
import { decodeCR1155TokenConfig } from "./decode";
import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";

export const prepareTrackTokens = (trackIds: string[], crcState: CRCState) => {
  const tracks: CRCState["releases"][0]["tracks"][0]["track"][] = [];
  for (const release of crcState.releases) {
    for (const track of release.tracks) {
      if (trackIds.includes(track.track.id)) {
        tracks.push(track.track);
      }
    }
  }

  if (tracks.length === 0) {
    return [];
  }

  const tokenConfigs = tracks.map((track) => {
    if (!track.track_signatures?.[0]) {
      // no signatures so we need to build them from the db data
      const tokenPrice = numberToUSDCAmount(track.price);
      return {
        track,
        tokenConfig: {
          artist: getAddress(track.artist_id),
          artistPayoutAddress: getAddress(
            track.payout_address || track.artist_id,
          ),
          contentHash: track.nft_content_hash,
          uri: track.arweave_tx_id_metadata,
          tokenPrice: tokenPrice,
        },
      };
    }
    const decodedTokenConfig = decodeCR1155TokenConfig(
      track.track_signatures[0].signed_token_data,
    );
    if (track.payout_address) {
      // use the payout_address from the CRCState (i.e. the db representation)
      decodedTokenConfig.artistPayoutAddress = track.payout_address as Address;
    }
    return {
      track,
      tokenConfig: decodedTokenConfig,
    };
  });

  return tokenConfigs;
};
