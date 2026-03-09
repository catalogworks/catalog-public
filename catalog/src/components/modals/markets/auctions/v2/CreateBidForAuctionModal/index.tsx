// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { CREATE_BID_FOR_AUCTION_MODAL } from "@/constants/modals";

// Types
import { CreateBidForAuctionModalProps } from "@/types/modals";

const CreateBidForAuctionModalInner = dynamic(
  () => import("./CreateBidForAuctionModal"),
  {
    ssr: false,
    loading: () => (
      <Grid variant="fullscreen">
        <Spinner />
      </Grid>
    ),
  },
);

const CreateBidForAuctionModal = (props: CreateBidForAuctionModalProps) => (
  <BaseModal type={CREATE_BID_FOR_AUCTION_MODAL}>
    <CreateBidForAuctionModalInner {...props} />
  </BaseModal>
);

export default CreateBidForAuctionModal;
