// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { CANCEL_AUCTION_MODAL } from "@/constants/modals";

// Types
import { CancelAuctionModalProps } from "@/types/modals";

const CancelAuctionModalInner = dynamic(() => import("./CancelAuctionModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const CancelAuctionModal = (props: CancelAuctionModalProps) => (
  <BaseModal type={CANCEL_AUCTION_MODAL} title="Are you sure?">
    <CancelAuctionModalInner {...props} />
  </BaseModal>
);

export default CancelAuctionModal;
