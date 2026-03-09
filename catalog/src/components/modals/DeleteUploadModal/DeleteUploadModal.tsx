// Components
import { Button, Flex, Text } from "theme-ui";

// Hooks
import { useEffect } from "react";

// Constants
import { ACTIONS } from "@/constants/modals";

// Types
import { DeleteUploadModalProps } from "@/types/modals";

const DeleteUploadModal = ({
  deleteUpload,
  closeModal,
  dispatch,
}: DeleteUploadModalProps) => {
  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Are you sure?" },
    });
  }, []);

  return (
    <>
      <Text as="div" mb={5}>
        You'll have to start the upload process over from scratch
      </Text>

      <Flex sx={{ justifyContent: "center" }}>
        <Button onClick={closeModal} variant="secondary" mr={4}>
          Cancel
        </Button>
        <Button onClick={deleteUpload} variant="remove">
          Delete this upload
        </Button>
      </Flex>
    </>
  );
};

export default DeleteUploadModal;
