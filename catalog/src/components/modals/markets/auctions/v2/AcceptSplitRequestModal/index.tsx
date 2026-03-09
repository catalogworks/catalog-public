// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { APPROVE_AUCTION_MODAL } from "@/constants/modals";

// Types
import { AcceptSplitRequestModalProps } from "@/types/modals";

const AcceptSplitRequestModalInner = dynamic(
  () => import("./AcceptSplitRequestModal"),
  {
    ssr: false,
    loading: () => (
      <Grid variant="fullscreen">
        <Spinner />
      </Grid>
    ),
  },
);

const AcceptSplitRequestModal = (props: AcceptSplitRequestModalProps) => (
  <BaseModal type={APPROVE_AUCTION_MODAL}>
    <AcceptSplitRequestModalInner {...props} />
  </BaseModal>
);

export default AcceptSplitRequestModal;
