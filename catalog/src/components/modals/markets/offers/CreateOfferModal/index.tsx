// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { CREATE_OFFER_MODAL } from "@/constants/modals";

// Types
import { CreateOfferModalProps } from "@/types/modals";

const CreateOfferModalInner = dynamic(() => import("./CreateOfferModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const CreateOfferModal = (props: CreateOfferModalProps) => (
  <BaseModal type={CREATE_OFFER_MODAL}>
    <CreateOfferModalInner {...props} />
  </BaseModal>
);

export default CreateOfferModal;
