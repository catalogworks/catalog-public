// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { UPDATE_AUCTION_MODAL } from "@/constants/modals";

// Types
import { UpdateAuctionModalProps } from "@/types/modals";

const UpdateAuctionModalInner = dynamic(() => import("./UpdateAuctionModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const UpdateAuctionModalWrapper = (props: UpdateAuctionModalProps) => (
  <BaseModal type={UPDATE_AUCTION_MODAL}>
    <UpdateAuctionModalInner {...props} />
  </BaseModal>
);

export default UpdateAuctionModalWrapper;
