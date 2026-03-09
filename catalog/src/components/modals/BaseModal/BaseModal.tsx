// Components
import { Box, Grid } from "theme-ui";
import { StyledModalHeader } from "./styles";

// React aria
import { useOverlay, useModal, OverlayContainer } from "@react-aria/overlays";
import { useDialog } from "@react-aria/dialog";
import { FocusScope } from "@react-aria/focus";

// Store
import { Children, cloneElement, useContext, useRef } from "react";
import { ModalContext } from "@/store";

// Types
import { ModalContextType } from "@/types/store";
type ModalDialogProps = {
  children: any;
  type: string;
  width?: number;
  resetModalFromPlayer?: () => void;
};

const ModalDialog = ({
  children,
  type,
  width = 450,
  resetModalFromPlayer,
}: ModalDialogProps) => {
  const { modalType, closeModal, modalState, dispatch } =
    useContext<ModalContextType>(ModalContext);

  const loading = !modalState.title;

  // Handle interacting outside the dialog and pressing
  // the Escape key to close the modal.
  const ref = useRef();
  const { overlayProps } = useOverlay(
    {
      onClose: () => {
        closeModal();
        resetModalFromPlayer && resetModalFromPlayer();
      },
      isOpen: true,
      isDismissable: true,
    },
    ref,
  );

  // Prevent scrolling while the modal is open, and hide content
  // outside the modal from screen readers.
  // usePreventScroll()
  const { modalProps } = useModal();

  // Get props for the dialog and its title
  const { dialogProps } = useDialog({}, ref);

  const modalTypeMatch = modalType === type;

  const childrenWithModalState = Children.map(children, (child) =>
    cloneElement(child, {
      modalState: modalState,
      dispatch,
    }),
  );

  return (
    <>
      {modalTypeMatch && (
        <Grid
          variant="fullscreen"
          sx={{
            bg: "#06060699",
            backdropFilter: "blur(2px)",
            zIndex: "13000",
          }}
        >
          <FocusScope contain restoreFocus>
            <Box
              {...overlayProps}
              {...dialogProps}
              {...modalProps}
              ref={ref}
              sx={{
                variant: "boxes.default",
                bg: "background",
                width: ["100%", width],
                maxHeight: ["100vh", "85vh"],
                overflow: "auto",
                p: 0,
                mb: [8, 0],
              }}
            >
              <StyledModalHeader
                title={modalState.title}
                closeModal={closeModal}
                dispatch={dispatch}
                backButton={modalState.backButton}
                resetModalFromPlayer={resetModalFromPlayer}
              />

              {!loading && (
                <Box sx={{ width: "100%", height: "2px", bg: "border1" }} />
              )}

              <Box px={5} py={5}>
                {childrenWithModalState}
              </Box>
            </Box>
          </FocusScope>
        </Grid>
      )}
    </>
  );
};

const ModalContainer = (props) => (
  <OverlayContainer>
    <ModalDialog {...props} />
  </OverlayContainer>
);

export default ModalContainer;
