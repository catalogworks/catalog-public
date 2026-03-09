// Components
import DeleteUploadModalInner from "./DeleteUploadModal";
import BaseModal from "../BaseModal";

// Constants
import { DELETE_UPLOAD_MODAL } from "@/constants/modals";

// Types
import { DeleteUploadModalProps } from "@/types/modals";

const DeleteUploadModal = (props: DeleteUploadModalProps) => (
  <BaseModal type={DELETE_UPLOAD_MODAL}>
    <DeleteUploadModalInner {...props} />
  </BaseModal>
);

export default DeleteUploadModal;
