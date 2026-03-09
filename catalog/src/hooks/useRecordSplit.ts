// Hooks
import { useEffect, useState } from "react";
import { useAccount, usePublicClient } from "wagmi";

// Actions
import { getSplitMetadata } from "@/actions/splits";

// Utils
import * as Sentry from "@sentry/nextjs";
import { getThreeRecipients } from "@/utils/splits";
import { getUserByHandleOrId } from "@/utils/api/user";
import { getIpfsUri } from "@/utils/ipfs";

// Types
import type { Recipients } from "@/types/splits";
import type { Split } from "@0xsplits/splits-sdk/types";

const useRecordSplit = (royaltyPayoutAddress: string, artistId: string) => {
  const [split, setSplit] = useState<Split>(null);
  const [recipients, setRecipients] = useState<Recipients[]>([]);
  const [recipientAvatars, setRecipientAvatars] = useState([]);
  const [loadingSplit, setLoadingSplit] = useState<boolean>(false);
  const [fetchSplitError, setFetchSplitError] = useState(null);

  const publicClient = usePublicClient();
  const { chain } = useAccount();

  // Fetch split info
  useEffect(() => {
    const fetchSplitMetadata = async () => {
      if (royaltyPayoutAddress.toLowerCase() === artistId) {
        return;
      }

      try {
        setLoadingSplit(true);
        const splitMetadata = await getSplitMetadata(
          chain,
          publicClient,
          royaltyPayoutAddress as `0x${string}`,
        );
        if (!splitMetadata) {
          return setLoadingSplit(false);
        }

        setSplit(splitMetadata);

        const { controller, recipients: unformattedRecipients } = splitMetadata;
        const formattedRecipients = unformattedRecipients.map((r) => {
          return {
            ...r,
            address: r.recipient.address,
            isController: controller.address === r.recipient.address,
          };
        });
        setRecipients(formattedRecipients);
        setFetchSplitError(null);
      } catch (e) {
        setFetchSplitError(e);
        Sentry.captureException(e);
        console.error(e);
      }
      setLoadingSplit(false);
    };

    if (royaltyPayoutAddress) {
      fetchSplitMetadata();
    }
  }, [royaltyPayoutAddress, artistId, chain, publicClient]);

  useEffect(() => {
    const fetchRecipientsAvatars = async () => {
      const threeRecipients = getThreeRecipients(recipients);
      if (!threeRecipients.length) {
        return;
      }

      const avatars = await Promise.all(
        threeRecipients.map(async ({ address }) => {
          const catalogUser = await getUserByHandleOrId(address);
          const ipfsCid = catalogUser?.picture_uri?.replace("ipfs://", "");
          const src = ipfsCid && getIpfsUri(ipfsCid);
          if (catalogUser && src) {
            return { src, address };
          }
          return { address, name: address };
        }),
      );
      setRecipientAvatars(avatars);
    };

    recipients.length && fetchRecipientsAvatars();
  }, [recipients]);

  return {
    split,
    recipients,
    recipientAvatars,
    loadingSplit,
    fetchSplitError,
    setRecipients,
  };
};

export default useRecordSplit;
