// Components
import { Divider } from "theme-ui";
import RecipientItem from "../Shared/RecipientSearch/RecipientItem";
import Search from "../Shared/RecipientSearch/Search";
import ActionButtons from "../Shared/ActionButtons";
import TotalAllocation from "../Shared/TotalAllocation";
import WalletConfirmationModal from "@/components/modals/WalletConfirmationModal";
import CreateSplitModal from "@/components/modals/CreateSplitModal";
import BackButton from "@/components/buttons/back/BackButton";

// Hooks
import { useState, useEffect, useContext } from "react";
import { useNetworkSwitch } from "@/hooks/useNetworkSwitch";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";

// Utils
import { round } from "lodash";

// Context
import { ModalContext } from "store";

// Actions
import { createSplit } from "@/actions/splits";

// Constants
import { VIEW_SPLIT } from "@/constants/nav";
import {
  WALLET_CONFIRMATION_MODAL,
  CREATE_SPLIT_MODAL,
} from "@/constants/modals";
const INITIAL_FORM_DATA = {
  recipients: [{ address: "", percentAllocation: 0 }],
  controller: "" as `0x${string}`,
};

// Types
import type { Recipients } from "@/types/splits";

interface CreateSplitFormProps {
  recipientsList: Recipients[];
  setRecipientsList: (recipientsList: Recipients[]) => void;
  setSplitView: (splitView: string) => void;
  getUserSplits: () => Promise<void>;
}

const CreateSplitForm = ({
  recipientsList,
  setRecipientsList,
  setSplitView,
  getUserSplits,
}: CreateSplitFormProps) => {
  const { isOpen, modalType, openModal, closeModal } = useContext(ModalContext);
  const [totalAllocation, setTotalAllocation] = useState<number>(0);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState(null);
  const { chain } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  const addToRecipientsList = (recipient: Recipients) => {
    setRecipientsList([...recipientsList, recipient]);
  };

  const removeFromRecipientsList = (address: `0x${string}`) => {
    setRecipientsList(recipientsList.filter((r) => r.address !== address));
  };

  const changePercentageAllocation = (
    address: `0x${string}`,
    value: number,
  ) => {
    const recipientToUpdate = recipientsList.find((r) => r.address === address);
    recipientToUpdate.percentAllocation = value;
    setRecipientsList([...recipientsList]);
  };

  const handleCancelSplit = () => {
    setRecipientsList(
      recipientsList
        .filter((r) => r.isController)
        .map((r) => ({ ...r, percentAllocation: 0 })),
    );
    setSplitView(VIEW_SPLIT);
  };

  const handleSplitEvenly = () => {
    const count = recipientsList.length;
    const share = round(100 / count, 2);
    const remainder = round(100 - share * count, 2);

    setRecipientsList(
      recipientsList.map((r) => {
        const percentAllocation = r.isController
          ? round(share + remainder, 2)
          : share;
        return { ...r, percentAllocation };
      }),
    );
  };

  const { handleClick } = useNetworkSwitch();

  useEffect(() => {
    setTotalAllocation(
      round(
        recipientsList.reduce(
          (percentage, rec) => percentage + rec.percentAllocation,
          0,
        ),
        2,
      ),
    );
    return () => {
      setTotalAllocation(0);
    };
  }, [recipientsList]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    recipientsList.length &&
      setFormData({
        ...formData,
        recipients: recipientsList.map((r) => {
          return { address: r.address, percentAllocation: r.percentAllocation };
        }),
        controller: recipientsList.find((r) => r.isController).address,
      });

    return () => setFormData(INITIAL_FORM_DATA);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipientsList]);

  const handleCreateSplit = async () => {
    openModal(WALLET_CONFIRMATION_MODAL);
    const { recipients, controller } = formData;
    try {
      const receipt = await createSplit({
        chain,
        walletClient,
        publicClient,
        recipients,
        controller,
        closeSignatureModal: closeModal,
        setTxHash,
        openModal,
      });
      if (receipt) {
        getUserSplits();
        setSplitView(VIEW_SPLIT);
        closeModal();
      }
    } catch (e) {
      if (e.message.includes("User rejected the request")) {
        return closeModal();
      }
    }
  };
  if (!recipientsList) {
    return null;
  }
  return (
    <>
      <BackButton
        primaryFunction={() => {
          handleCancelSplit();
          setSplitView(VIEW_SPLIT);
        }}
      />
      <Search
        addToRecipientsList={addToRecipientsList}
        recipientList={recipientsList}
        setError={setError}
        error={error}
      />
      <Divider mt={3} mb={0} />
      {recipientsList.map((recipient) => {
        return (
          <RecipientItem
            key={recipient.address}
            recipient={recipient}
            removeFromRecipientsList={removeFromRecipientsList}
            changePercentageAllocation={changePercentageAllocation}
          />
        );
      })}
      <TotalAllocation
        totalAllocation={totalAllocation}
        handleSplitEvenly={handleSplitEvenly}
        recipientsList={recipientsList}
      />
      <ActionButtons
        disabled={totalAllocation !== 100}
        handleCreateSplit={() => handleClick(handleCreateSplit)}
        handleCancelSplit={handleCancelSplit}
        primaryTitle="Create split"
        secondaryTitle="Cancel"
        setError={setError}
      />
      {isOpen && modalType === WALLET_CONFIRMATION_MODAL && (
        <WalletConfirmationModal />
      )}
      {isOpen && modalType === CREATE_SPLIT_MODAL && (
        <CreateSplitModal txHash={txHash} />
      )}
    </>
  );
};

export default CreateSplitForm;
