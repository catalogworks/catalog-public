// Components
import { Box, Divider } from "theme-ui";
import RecipientItem from "../Shared/RecipientSearch/RecipientItem";
import Search from "../Shared/RecipientSearch/Search";
import ActionButtons from "../Shared/ActionButtons";
import TotalAllocation from "../Shared/TotalAllocation";
import WalletConfirmationModal from "@/components/modals/WalletConfirmationModal";
import UpdateSplitModal from "@/components/modals/UpdateSplitModal";
import BackButton from "@/components/buttons/back/BackButton";

// Hooks
import { useState, useEffect, useContext, useCallback } from "react";
import { useNetworkSwitch } from "@/hooks/useNetworkSwitch";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";

// Utils
import { round } from "lodash";

// Context
import { ModalContext } from "@/store";

// Actions
import { updateSplit } from "@/actions/splits";

// Constants
import { VIEW_SPLIT } from "@/constants/nav";
import {
  WALLET_CONFIRMATION_MODAL,
  UPDATE_SPLIT_MODAL,
} from "@/constants/modals";

// Types
import type { Split } from "@0xsplits/splits-sdk/types";
import type { Recipients } from "@/types/splits";

interface CreateSplitFormProps {
  splitView: string;
  splitToEdit: Split;
  recipientsList: Recipients[];
  setRecipientsList: (recipientsList: Recipients[]) => void;
  setSplitView: (splitView: string) => void;
  setSplitToEdit: (split: Split) => void;
  getUserSplits: () => Promise<void>;
}

const EditSplitForm = ({
  splitView,
  splitToEdit,
  recipientsList,
  setRecipientsList,
  setSplitView,
  getUserSplits,
  setSplitToEdit,
}: CreateSplitFormProps) => {
  const { isOpen, modalType, openModal, closeModal } = useContext(ModalContext);
  const [totalAllocation, setTotalAllocation] = useState<number>(0);
  const [formData, setFormData] = useState(null);
  const [txHash, setTxHash] = useState<`0x${string}`>(null);
  const [error, setError] = useState<string>(null);
  const { chain } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  const addToRecipientsList = (recipient: Recipients) => {
    setRecipientsList([...recipientsList, recipient]);
  };

  const removeFromRecipientsList = (address: string) => {
    setRecipientsList(recipientsList.filter((r) => r.address !== address));
  };

  const changePercentageAllocation = (address: string, value: number) => {
    const recipientToUpdate = recipientsList.find((r) => r.address === address);
    recipientToUpdate.percentAllocation = value;
    setRecipientsList([...recipientsList]);
  };
  const handleCancelEditSplit = () => {
    setRecipientsList(null);
    setSplitToEdit(null);
    setSplitView(VIEW_SPLIT);
  };
  const extractedRecipients = recipientsList.map((r) => {
    return {
      address: r.address.toLowerCase(),
      percentAllocation: r.percentAllocation,
    };
  });
  const extractedSplitToEdit = splitToEdit.recipients.map((r) => {
    return {
      address: r.recipient.address.toLowerCase(),
      percentAllocation: r.percentAllocation,
    };
  });

  const isFormChanged = useCallback(() => {
    const isChanged = extractedRecipients.some((r) => {
      const match = extractedSplitToEdit.find(
        (s) =>
          s.address === r.address &&
          s.percentAllocation === r.percentAllocation,
      );
      return !match;
    });
    return isChanged;
  }, [extractedRecipients, extractedSplitToEdit]);

  const isRecipientWithNoAllocation = useCallback(() => {
    const hasNoAllocation = recipientsList.some(
      (r) => r.percentAllocation === 0,
    );
    return hasNoAllocation;
  }, [recipientsList]);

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
    return () => setTotalAllocation(0);
  }, [recipientsList]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  useEffect(() => {
    setFormData({
      ...formData,
      recipients: extractedRecipients,
      controller: recipientsList.find((r) => r.isController).address,
      distributorFeePercent: splitToEdit.distributorFeePercent,
      splitAddress: splitToEdit.address,
    });

    return () => setFormData(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipientsList]);

  const { handleClick } = useNetworkSwitch();

  const handleUpdateSplit = async () => {
    openModal(WALLET_CONFIRMATION_MODAL);
    const { recipients, distributorFeePercent, controller, splitAddress } =
      formData;
    try {
      const receipt = await updateSplit({
        chain,
        walletClient,
        publicClient,
        splitAddress,
        recipients,
        distributorFeePercent,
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
    <Box sx={{ mb: 8 }}>
      <BackButton primaryFunction={handleCancelEditSplit} />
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
        disabled={
          totalAllocation !== 100 ||
          !isFormChanged() ||
          isRecipientWithNoAllocation()
        }
        handleUpdateSplit={() => handleClick(handleUpdateSplit)}
        handleCancelEditSplit={handleCancelEditSplit}
        primaryTitle="Update split"
        secondaryTitle="Cancel"
        splitView={splitView}
        setError={setError}
      />
      {isOpen && modalType === WALLET_CONFIRMATION_MODAL && (
        <WalletConfirmationModal />
      )}
      {isOpen && modalType === UPDATE_SPLIT_MODAL && (
        <UpdateSplitModal txHash={txHash} />
      )}
    </Box>
  );
};

export default EditSplitForm;
