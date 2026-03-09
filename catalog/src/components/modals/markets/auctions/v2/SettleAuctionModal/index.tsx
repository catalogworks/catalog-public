// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { SETTLE_AUCTION_MODAL } from "@/constants/modals";

// Types
import { SettleAuctionModalProps } from "@/types/modals";

const SettleAuctionModalInner = dynamic(() => import("./SettleAuctionModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const SettleAuctionModal = (props: SettleAuctionModalProps) => (
  <BaseModal type={SETTLE_AUCTION_MODAL}>
    <SettleAuctionModalInner {...props} />
  </BaseModal>
);

export default SettleAuctionModal;
