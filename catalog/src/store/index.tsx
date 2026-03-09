import UserContextProvider, { UserContext } from "./UserContext";
import MusicPlayerContextProvider, {
  MusicPlayerContext,
} from "./MusicPlayerContext";
import ModalContextProvider, { ModalContext } from "./ModalContext";
import OverlayContextProvider, { OverlayContext } from "./OverlayContext";

export const Store = ({ children }) => {
  return (
    <UserContextProvider>
      <MusicPlayerContextProvider>
        <OverlayContextProvider>
          <ModalContextProvider>{children}</ModalContextProvider>
        </OverlayContextProvider>
      </MusicPlayerContextProvider>
    </UserContextProvider>
  );
};

export { UserContext, ModalContext, OverlayContext, MusicPlayerContext };
