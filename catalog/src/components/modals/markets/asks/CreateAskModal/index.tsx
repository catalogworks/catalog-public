// Actions
import { isApprovedForAll, isModuleApproved } from "@/actions/approvals";

// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import dynamic from "next/dynamic";
import BaseModal from "../../../BaseModal";

// Constants
import { zoraAddresses } from "@catalogworks/cdk-viem";
import { CREATE_ASK_MODAL } from "@/constants/modals";

// Hooks
import { useEffect, useState } from "react";
import { useAccount, usePublicClient } from "wagmi";

// Types
import type { CreateAskModalProps } from "@/types/modals";
import { ModalType } from "@/types/enums/modalType";

const CreateAskModalInner = dynamic(() => import("./CreateAskModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const CreateAskModal = (props: CreateAskModalProps) => {
  const { token, userId, openApproveModuleModal, openTransferHelperModal } =
    props;
  const [loading, setLoading] = useState<boolean>(true);
  const { chain } = useAccount();
  const publicClient = usePublicClient();

  useEffect(() => {
    const checkV3AskModuleIsApproved = async () => {
      const isV3AskApproved = await isModuleApproved(
        publicClient,
        chain.id,
        userId,
        zoraAddresses.mainnet.AsksV1_1,
      );
      if (!isV3AskApproved) {
        openApproveModuleModal(ModalType.CREATE_ASK);
      }
      const isTransferHelperApproved = await isApprovedForAll(
        publicClient,
        chain.id,
        userId,
        zoraAddresses.mainnet.ERC721TransferHelper,
        token.token_contract,
      );
      isTransferHelperApproved
        ? setLoading(false)
        : openTransferHelperModal(ModalType.CREATE_ASK);
    };
    checkV3AskModuleIsApproved();
  }, [
    chain.id,
    publicClient,
    userId,
    token.token_contract,
    openApproveModuleModal,
    openTransferHelperModal,
  ]);

  return (
    <BaseModal type={CREATE_ASK_MODAL}>
      {loading ? (
        <Grid variant="fullscreen">
          <Spinner />
        </Grid>
      ) : (
        <CreateAskModalInner {...props} />
      )}
    </BaseModal>
  );
};

export default CreateAskModal;
