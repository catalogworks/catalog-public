import DeletePlaylistModal from "./DeletePlaylistModal";
import BaseModal from "../../BaseModal";
import { DELETE_PLAYLIST_MODAL } from "constants/modals";

const DeletePlaylistModalOuter = (props) => {
  return (
    <BaseModal type={DELETE_PLAYLIST_MODAL}>
      <DeletePlaylistModal {...props} />
    </BaseModal>
  );
};

export default DeletePlaylistModalOuter;
