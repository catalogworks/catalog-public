import UpdateSplitModalInner from "./UpdateSplitModalInner";
import BaseModal from "@/components/modals/BaseModal";
import { UPDATE_SPLIT_MODAL } from "@/constants/modals";

const UpdateSplitModal = ({ txHash }) => (
  <BaseModal type={UPDATE_SPLIT_MODAL}>
    <UpdateSplitModalInner txHash={txHash} dispatch />
  </BaseModal>
);

export default UpdateSplitModal;
