import { createContext, useReducer, useState } from "react";
import { useOverlayTriggerState } from "@react-stately/overlays";
import { ModalType } from "@/types/enums/modalType";
import {
  ProviderProps,
  ModalContextType,
  ModalState,
  ModalActions,
  ModalReducer,
} from "@/types/store";
import { ModalActionTypes } from "@/types/enums/actions";

const initialState: ModalState = {
  pageIndex: 0,
  title: null,
  backButton: false,
};

const reducer = (modalState: ModalState, action: ModalActions) => {
  switch (action.type) {
    case ModalActionTypes.INCREMENT:
      return { ...modalState, pageIndex: modalState.pageIndex + 1 };
    case ModalActionTypes.DECREMENT:
      return { ...modalState, pageIndex: modalState.pageIndex - 1 };
    case ModalActionTypes.SET_TITLE:
      return { ...modalState, title: action.payload.title };
    case ModalActionTypes.HIDE_BACK_BUTTON:
      return { ...modalState, backButton: false };
    case ModalActionTypes.SHOW_BACK_BUTTON:
      return { ...modalState, backButton: true };
    case ModalActionTypes.RESET_INDEX:
      return { ...modalState, pageIndex: 0 };
    default:
      throw new Error("Unhandled action in Modal Reducer");
  }
};

const ModalContextProvider = ({ children }: ProviderProps) => {
  // Modal state
  const [modalState, dispatch] = useReducer<ModalReducer>(
    reducer,
    initialState,
  );
  const overlayState = useOverlayTriggerState({});
  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalVariables, setModalVariables] = useState<any>(null);

  // Functions to open and close the modal
  const openModal = (modalName: ModalType, variables: any = null) => {
    if (!modalName) return;
    overlayState.open();
    setModalType(modalName);
    setModalVariables(variables);
  };

  const closeModal = () => {
    overlayState.close();
    setModalType(null);
    setModalVariables(null);
  };

  const { isOpen } = overlayState;

  return (
    <ModalContext.Provider
      value={{
        isOpen,
        modalType,
        modalVariables,
        openModal,
        closeModal,
        modalState,
        dispatch,
      }}
    >
      {children}
    </ModalContext.Provider>
  );
};

export const ModalContext = createContext<ModalContextType>(
  {} as ModalContextType,
);
export default ModalContextProvider;
