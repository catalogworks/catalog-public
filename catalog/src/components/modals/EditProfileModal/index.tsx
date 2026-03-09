// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { PROFILE_EDIT_MODAL } from "@/constants/modals";

const EditProfileModalInner = dynamic(() => import("./EditProfileModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const EditProfileModal = (props) => (
  <BaseModal type={PROFILE_EDIT_MODAL} title="Edit profile" width="auto">
    <EditProfileModalInner {...props} />
  </BaseModal>
);

export default EditProfileModal;
