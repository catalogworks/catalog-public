import PressRecordModalInner from "./PressRecordModal";
import BaseModal from "../BaseModal";
import { PRESS_RECORD_MODAL } from "@/constants/modals";

const PressRecordModal = (props) => (
  <BaseModal type={PRESS_RECORD_MODAL} width="500px">
    <PressRecordModalInner {...props} />
  </BaseModal>
);

export default PressRecordModal;
