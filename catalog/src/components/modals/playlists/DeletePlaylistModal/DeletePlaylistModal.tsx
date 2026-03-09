// Hooks
import { useEffect } from "react";

//Components
import { Button, Flex, Text } from "theme-ui";
import StyledActionButton from "components/styled/buttons/ActionButton";
import StyledInputError from "components/styled/inputs/InputError";

// Constants
import { ACTIONS } from "constants/modals";

const DeletePlaylistModal = ({
  deletingPlaylist,
  deletePlaylistError,
  handleDeletePlaylist,
  closeModal,
  dispatch,
}) => {
  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: {
        title: "Delete this playlist",
      },
    });
  }, []);

  return (
    <>
      <Text as="div" mb={5}>
        Are you sure? This action can't be undone.
      </Text>

      <Flex sx={{ justifyContent: "center" }}>
        <Button
          onClick={closeModal}
          disabled={deletingPlaylist}
          variant="secondary"
          mr={4}
        >
          Cancel
        </Button>
        <StyledActionButton
          autoFocus={true}
          variant="remove"
          defaultText="Delete"
          loadingText="Deleting"
          actionLoading={deletingPlaylist}
          disabled={deletingPlaylist}
          onClick={handleDeletePlaylist}
        />
      </Flex>

      {deletePlaylistError && (
        <StyledInputError
          text={"there was a problem deleting your playlist"}
          large={true}
          styles={{ pt: 4, mb: 0 }}
        />
      )}
    </>
  );
};

export default DeletePlaylistModal;
