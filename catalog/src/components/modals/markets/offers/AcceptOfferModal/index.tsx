// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { ACCEPT_OFFER_MODAL } from "@/constants/modals";

// Types
import { AcceptOfferModalProps } from "@/types/modals";

const AcceptOfferModalInner = dynamic(() => import("./AcceptOfferModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const AcceptOfferModal = (props: AcceptOfferModalProps) => (
  <BaseModal type={ACCEPT_OFFER_MODAL}>
    <AcceptOfferModalInner {...props} />
  </BaseModal>
);

export default AcceptOfferModal;
