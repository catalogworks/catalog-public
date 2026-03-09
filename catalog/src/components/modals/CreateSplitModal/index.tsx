// Components
import CreateSplitModalInner from "./CreateSplitModalInner";
import BaseModal from "@/components/modals/BaseModal";

// Constants
import { CREATE_SPLIT_MODAL } from "@/constants/modals";

// Types
type CreateSplitModalProps = {
  txHash: string;
};

const CreateSplitModal = ({ txHash }: CreateSplitModalProps) => (
  <BaseModal type={CREATE_SPLIT_MODAL}>
    <CreateSplitModalInner txHash={txHash} />
  </BaseModal>
);

export default CreateSplitModal;
