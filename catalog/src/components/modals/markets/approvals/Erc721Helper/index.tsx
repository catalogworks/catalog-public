// Components
import { Grid } from "theme-ui";
import Spinner from "@/components/Spinner";
import BaseModal from "../../../BaseModal";
import dynamic from "next/dynamic";

// Constants
import { ERC721_HELPER } from "@/constants/modals";

// Types
import { Erc721HelperModalProps } from "@/types/modals";

const Erc721HelperModalInner = dynamic(() => import("./Erc721Helper"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const Erc721HelperModal = (props: Erc721HelperModalProps) => (
  <BaseModal type={ERC721_HELPER}>
    <Erc721HelperModalInner {...props} />
  </BaseModal>
);

export default Erc721HelperModal;
