// Components
import ConnectModal from "./ConnectModal";
import BaseModal from "../BaseModal";

// Constants
import { CONNECT_MODAL } from "@/constants/modals";

const ConnectModalOuter = () => {
  return (
    <BaseModal type={CONNECT_MODAL} width={400}>
      <ConnectModal />
    </BaseModal>
  );
};

export default ConnectModalOuter;
