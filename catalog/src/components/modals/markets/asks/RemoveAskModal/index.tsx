// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { REMOVE_ASK_MODAL } from "@/constants/modals";

// Types
import { RemoveAskModalProps } from "@/types/modals";

const RemoveAskModalInner = dynamic(() => import("./RemoveAskModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const RemoveAskModal = (props: RemoveAskModalProps) => (
  <BaseModal type={REMOVE_ASK_MODAL}>
    <RemoveAskModalInner {...props} />
  </BaseModal>
);

export default RemoveAskModal;
