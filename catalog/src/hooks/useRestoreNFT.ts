import { useEffect, useState } from "react";
import { restoreNFT } from "@/actions/tracks/restoreNFT";
import { Squidward_Cnft, Uploads } from "@/types/__generated__/hasura/types";

const INTERVAL = 5000;

export const useRestoreNFT = ({
  track,
  cnft = {} as Squidward_Cnft,
  refetchToken,
  upload = {} as Uploads,
  pressing = false,
}) => {
  const [numAttempts, setNumAttempts] = useState(0);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (track && !track.nft_id) {
      const restoreInterval = setInterval(() => {
        if (track?.id && !track.nft_id && refetchToken) {
          restoreNFT(track, cnft, upload)
            .then((nft_id) => {
              if (nft_id) {
                refetchToken();
                clearInterval(restoreInterval);
                setSuccess(true);
              } else {
                setNumAttempts((n) => n + 1);
              }
            })
            .catch((err) => {
              console.error({ err });
              setError(
                `Error attempting to restore NFT (${numAttempts}): ${err.message}`,
              );
              setNumAttempts((n) => n + 1);
            });
        }
      }, INTERVAL);
      return () => clearInterval(restoreInterval);
    } else if (!track && cnft && upload && !pressing) {
      restoreNFT(null, cnft, upload)
        .then(() => setSuccess(true))
        .catch((err) => console.warn(err));
    }
  }, [pressing, track, refetchToken, numAttempts, cnft, upload]);

  return { numAttempts, success, error };
};
