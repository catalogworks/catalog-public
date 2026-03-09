// Components
import { Grid } from "theme-ui";
import BaseModal from "../../../../BaseModal";
import Spinner from "@/components/Spinner";
import dynamic from "next/dynamic";

// Constants
import { CREATE_V3_AUCTION_MODAL } from "@/constants/modals";
import { zoraAddresses } from "@catalogworks/cdk-viem";

// Hooks
import { useEffect, useState } from "react";
import { useAccount, usePublicClient } from "wagmi";

// Actions
import { isApprovedForAll, isModuleApproved } from "@/actions/approvals";

// Types
import type { CreateV3AuctionModalProps } from "@/types/modals";
import { ModalType } from "@/types/enums/modalType";

const CreateV3AuctionModalInner = dynamic(
  () => import("./CreateV3AuctionModal"),
  {
    ssr: false,
    loading: () => (
      <Grid variant="fullscreen">
        <Spinner />
      </Grid>
    ),
  },
);

const WrappedCreateV3AuctionModal = (props: CreateV3AuctionModalProps) => {
  const { token, userId, openTransferHelperModal, openApproveModuleModal } =
    props;
  const [loading, setLoading] = useState<boolean>(true);
  const { chain } = useAccount();
  const publicClient = usePublicClient();

  useEffect(() => {
    const checkV3AuctionModulesApproved = async () => {
      const isCoreEthApproved = await isModuleApproved(
        publicClient,
        chain.id,
        userId,
        zoraAddresses.mainnet.ReserveAuctionCoreEth,
      );
      if (!isCoreEthApproved) {
        openApproveModuleModal(ModalType.CREATE_V3_AUCTION);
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
        : openTransferHelperModal(ModalType.CREATE_V3_AUCTION);
    };
    checkV3AuctionModulesApproved();
  }, [
    chain.id,
    publicClient,
    userId,
    token.token_contract,
    openApproveModuleModal,
    openTransferHelperModal,
  ]);

  return (
    <BaseModal type={CREATE_V3_AUCTION_MODAL}>
      {loading ? (
        <Grid variant="fullscreen">
          <Spinner />
        </Grid>
      ) : (
        <CreateV3AuctionModalInner {...props} />
      )}
    </BaseModal>
  );
};

export default WrappedCreateV3AuctionModal;
