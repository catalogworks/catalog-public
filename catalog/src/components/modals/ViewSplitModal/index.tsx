// Components
import ViewSplitModal from "./ViewSplitModal";
import BaseModal from "@/components/modals/BaseModal";

// Constants
import { VIEW_SPLIT_MODAL } from "@/constants/modals";

// Types
import type { ViewSplitModalProps } from "@/types/modals";

const ViewSplitModalWrapper = (props: ViewSplitModalProps) => (
  <BaseModal type={VIEW_SPLIT_MODAL}>
    <ViewSplitModal {...props} />
  </BaseModal>
);

export default ViewSplitModalWrapper;
