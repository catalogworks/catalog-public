// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { FILL_ASK_MODAL } from "@/constants/modals";

// Types
import { FillAskModalProps } from "@/types/modals";

const FillAskModalInner = dynamic(() => import("./FillAskModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const FillAskModal = (props: FillAskModalProps) => (
  <BaseModal type={FILL_ASK_MODAL}>
    <FillAskModalInner {...props} />
  </BaseModal>
);

export default FillAskModal;
