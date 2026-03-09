// Components
import { Grid } from "@theme-ui/components";
import BaseModal from "../../BaseModal";
import Spinner from "@/components/Spinner";
import dynamic from "next/dynamic";

// Constants
import { ADD_TO_PLAYLIST_MODAL } from "@/constants/modals";

// Types
import { AddToPlaylistModalProps } from "@/types/playlists";

const AddToPlaylistModalInner = dynamic(() => import("./AddToPlaylistModal"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const AddToPlaylistModal = (props: AddToPlaylistModalProps) => {
  return (
    <BaseModal
      type={ADD_TO_PLAYLIST_MODAL}
      resetModalFromPlayer={props.resetModalFromPlayer}
    >
      <AddToPlaylistModalInner {...props} />
    </BaseModal>
  );
};

export default AddToPlaylistModal;
