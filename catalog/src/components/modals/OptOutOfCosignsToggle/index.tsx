// Components
import OptOutOfCosignsToggleModal from "./OptOutOfCosignsToggleModal";
import BaseModal from "../BaseModal";

// Constants
import { OPT_OUT_OF_COSIGNS_TOGGLE_MODAL } from "@/constants/modals";

// Types
import { OptOutOfCosignsToggleModalProps } from "@/types/modals";

const OptOutOfCosignsToggleModalOuter = (
  props: OptOutOfCosignsToggleModalProps,
) => {
  return (
    <BaseModal type={OPT_OUT_OF_COSIGNS_TOGGLE_MODAL}>
      <OptOutOfCosignsToggleModal {...props} />
    </BaseModal>
  );
};

export default OptOutOfCosignsToggleModalOuter;
