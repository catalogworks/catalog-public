// Components
import { Flex } from "theme-ui";
import SplitListItemWrapper from "./SplitListItemWrapper";
import SplitsListItemRecipientInfo from "./SplitsListItemRecipientInfo";
import SplitsListItemButtons from "./SplitsListItemButtons";
import SplitsDetailTitles from "./SplitsDetailTitles";
import SplitsDetailItem from "./SplitsDetailItem";

// Hooks
import { useState, useEffect, useContext, useRef } from "react";
import { useAccount, usePublicClient } from "wagmi";
import { useRouter } from "next/router";

// Context
import { UserContext } from "@/store";

// Utils
import { getUserByHandleOrId } from "@/utils/api/user";
import { getIpfsUri } from "@/utils/ipfs";
import {
  getThreeRecipients,
  isMutableSplit,
  isUserTheController,
} from "@/utils/splits";

// Actions
import { getSplitEarnings } from "@/actions/splits";

// Constants
import { EDIT_SPLIT } from "@/constants/nav";

// Types
import type { Split } from "@0xsplits/splits-sdk/types";

interface SplitsListItemProps {
  split: Split;
  setSplitView: (view: string) => void;
  updatePage: (page: string) => void;
  setSplitToUpload: (split: Split) => void;
  setSplitToEdit: (split: Split) => void;
}
const SplitsListItem = ({
  split,
  setSplitView,
  updatePage,
  setSplitToUpload,
  setSplitToEdit,
}: SplitsListItemProps) => {
  const currentRoute = useRouter().asPath;
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const linkButtonRef = useRef<HTMLAnchorElement>(null);
  const selectButtonRef = useRef<HTMLButtonElement>(null);

  const [{ user }] = useContext(UserContext);
  const { address: splitAddress, recipients, controller } = split;

  const [isOpen, setIsOpen] = useState(false);
  const [activeBalances, setActiveBalances] = useState(false);
  const [amountDistributed, setAmountDistributed] = useState(null);
  const [recipientsAvatars, setRecipientsAvatars] = useState([]);

  const publicClient = usePublicClient();
  const { chain } = useAccount();

  const splitURL = `https://app.0xsplits.xyz/accounts/${splitAddress}`;

  useEffect(() => {
    const fetchEarnings = async () => {
      const earnings = await getSplitEarnings(
        chain,
        publicClient,
        splitAddress,
      );
      if (earnings.activeBalances.length) {
        setActiveBalances(true);
      }
      if (earnings.distributed) {
        setAmountDistributed(earnings.distributed);
      }
    };
    fetchEarnings();
  }, [chain, publicClient, splitAddress]);

  const handleClickOnEditSplit = () => {
    setSplitToEdit(split);
    setSplitView(EDIT_SPLIT);
  };

  const handleClickOnSelectSplit = () => {
    setSplitToUpload(split);
    updatePage("METADATA");
  };

  const handleClickOnListItem = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
  ) => {
    switch (true) {
      case editButtonRef.current.contains(event.target as Node):
        handleClickOnEditSplit();
        break;
      case linkButtonRef.current.contains(event.target as Node):
        break;
      case selectButtonRef.current.contains(event.target as Node):
        handleClickOnSelectSplit();
        break;
      default:
        setIsOpen(!isOpen);
        break;
    }
  };

  useEffect(() => {
    const fetchRecipientsAvatars = async () => {
      const inputRecipients = recipients.map((r) => {
        const isController = r.recipient.address === controller.address;
        return { ...r, address: r.recipient.address, isController };
      });

      const threeRecipients = getThreeRecipients(inputRecipients);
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
      setRecipientsAvatars(avatars);
    };
    fetchRecipientsAvatars();
  }, [recipients, controller]);

  return (
    <>
      <SplitListItemWrapper
        pointer={true}
        hover={true}
        handleClickOnListItem={handleClickOnListItem}
      >
        <SplitsListItemRecipientInfo
          recipients={recipients}
          recipientsAvatars={recipientsAvatars}
          id={splitAddress}
        />
        <SplitsListItemButtons
          editButtonRef={editButtonRef}
          linkButtonRef={linkButtonRef}
          selectButtonRef={selectButtonRef}
          currentRoute={currentRoute}
          isUserTheController={isUserTheController(
            split,
            user.id as `0x${string}`,
          )}
          setSplitToEdit={setSplitToEdit}
          split={split}
          splitURL={splitURL}
          isOpen={isOpen}
        />
      </SplitListItemWrapper>

      {isOpen && (
        <>
          <SplitsDetailTitles />
          <Flex
            sx={{
              display: `${isOpen ? "block" : "none"}`,
              overflow: "auto",
              background: "surface1",
              maxHeight: 950,
            }}
          >
            {recipients.map((recipient) => {
              const {
                recipient: { address },
                percentAllocation,
              } = recipient;
              return (
                <SplitsDetailItem
                  key={address}
                  address={address}
                  percentAllocation={percentAllocation}
                  activeBalances={activeBalances}
                  amountDistributed={amountDistributed}
                  controllerAddress={isMutableSplit && controller.address}
                />
              );
            })}
          </Flex>
        </>
      )}
    </>
  );
};

export default SplitsListItem;
