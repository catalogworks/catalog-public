import { createContext, useMemo } from "react";
import { useOverlayTriggerState } from "@react-stately/overlays";
import { OverlayContextType, ProviderProps } from "@/types/store";

const OverlayContextProvider = ({ children }: ProviderProps) => {
  // Overlay state
  const state = useOverlayTriggerState({});

  const openOverlay = () => state.open();
  const closeOverlay = () => state.close();

  const { isOpen: overlayIsOpen } = useMemo(() => state, [state]);

  return (
    <OverlayContext.Provider
      value={{
        overlayIsOpen,
        openOverlay,
        closeOverlay,
      }}
    >
      {children}
    </OverlayContext.Provider>
  );
};

export const OverlayContext = createContext<OverlayContextType>(
  {} as OverlayContextType,
);
export default OverlayContextProvider;
