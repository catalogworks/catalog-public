// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import dynamic from "next/dynamic";
import BaseModal from "../../../BaseModal";

// Constants
import { UPDATE_ASK_MODAL } from "@/constants/modals";

// Types
import { UpdateAskModalProps } from "@/types/modals";

const UpdateAskModalInner = dynamic(() => import("./UpdateAskModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const UpdateAskModal = (props: UpdateAskModalProps) => (
  <BaseModal type={UPDATE_ASK_MODAL}>
    <UpdateAskModalInner {...props} />
  </BaseModal>
);

export default UpdateAskModal;
