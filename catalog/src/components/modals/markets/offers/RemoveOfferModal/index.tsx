// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { REMOVE_OFFER_MODAL } from "@/constants/modals";

// Types
import { RemoveOfferModalProps } from "@/types/modals";

const RemoveOfferModalInner = dynamic(() => import("./RemoveOfferModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const RemoveOfferModal = (props: RemoveOfferModalProps) => (
  <BaseModal type={REMOVE_OFFER_MODAL}>
    <RemoveOfferModalInner {...props} />
  </BaseModal>
);

export default RemoveOfferModal;
