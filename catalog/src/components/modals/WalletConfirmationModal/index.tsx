// Components
import WalletConfirmationModalInner from "./WalletConfirmationModal";
import BaseModal from "../BaseModal";

// Constants
import { WALLET_CONFIRMATION_MODAL } from "@/constants/modals";

const WalletConfirmationModal = () => (
  <BaseModal type={WALLET_CONFIRMATION_MODAL}>
    <WalletConfirmationModalInner />
  </BaseModal>
);

export default WalletConfirmationModal;
