// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { APPROVE_MODULE } from "@/constants/modals";

// Types
import { ModuleManagerModalProps } from "@/types/modals";

const ModuleManagerModalInner = dynamic(() => import("./ModuleManager"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const ModuleManagerModal = (props: ModuleManagerModalProps) => (
  <BaseModal type={APPROVE_MODULE}>
    <ModuleManagerModalInner {...props} />
  </BaseModal>
);

export default ModuleManagerModal;
