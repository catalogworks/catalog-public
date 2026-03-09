// Components
import KeyboardShortcutsModalInner from "./KeyboardShortcutsModal";
import BaseModal from "../BaseModal";

// Constants
import { KEYBOARD_SHORTCUTS_MODAL } from "@/constants/modals";

const KeyboardShortcutsModal = () => {
  return (
    <BaseModal type={KEYBOARD_SHORTCUTS_MODAL}>
      <KeyboardShortcutsModalInner />
    </BaseModal>
  );
};

export default KeyboardShortcutsModal;
