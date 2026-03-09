import { Grid } from "theme-ui";
import CloseButton from "@/components/buttons/close/CloseButton";

// React aria
import {
  useOverlay,
  usePreventScroll,
  OverlayContainer,
} from "@react-aria/overlays";
import { FocusScope } from "@react-aria/focus";

// Store
import { OverlayContext } from "@/store";

// Hooks
import { useContext, useRef } from "react";

// Constants
import { ZI_OVERLAY } from "@/constants/zIndex";

const OverlayContent = ({ children }) => {
  const { closeOverlay } = useContext(OverlayContext);

  const ref = useRef();
  const { overlayProps } = useOverlay(
    {
      onClose: closeOverlay,
      isOpen: true,
    },
    ref,
  );

  const handleEscKey = (e) => {
    if (e.code === "Escape") {
      closeOverlay();
    }
  };
  document.addEventListener("keyup", handleEscKey, true);

  // Prevent scrolling while the overlay is open, and hide content behind the overlay from screen readers
  usePreventScroll();

  return (
    <Grid
      onClick={(e) => {
        const target = e.target as Element;
        if (target.id === "overlay-content-box") {
          closeOverlay();
        }
      }}
      variant="fullscreen"
      sx={{
        bg: "#0c0c0ce6",
        zIndex: ZI_OVERLAY,
      }}
    >
      <FocusScope restoreFocus>
        <Grid
          id="overlay-content-box"
          {...overlayProps}
          ref={ref}
          sx={{
            width: "100%",
            height: "100%",
            maxHeight: "100vh",
            overflow: "auto",
            alignItems: "center",
            justifyItems: "center",
            pb: [6, 0],
          }}
        >
          <CloseButton
            onClick={closeOverlay}
            large={true}
            styles={{
              position: "absolute",
              top: [4, 4, 6],
              right: [4, 4, 6],
              width: ["80px", "80px", "120px"],
              height: ["80px", "80px", "120px"],
              zIndex: 100001,
            }}
          />
          {children}
        </Grid>
      </FocusScope>
    </Grid>
  );
};

const Overlay = (props) => (
  <OverlayContainer>
    <OverlayContent {...props} />
  </OverlayContainer>
);

export default Overlay;
