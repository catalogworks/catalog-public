import React, { SetStateAction } from "react";
import { ModalActionTypes, UserActionTypes } from "./enums/actions";
import { Spaces } from "./__generated__/hasura/types";

/*
 *
 *
 * Users Context
 *
 *
 */
type UserActions = ReducerActions<{
  [UserActionTypes.USER_DEVICE]: boolean;
  [UserActionTypes.USER_LOADING]: undefined;
  [UserActionTypes.USER_NOT_LOADING]: undefined;
  [UserActionTypes.USER_ERROR]: Error;
  [UserActionTypes.USER_SUCCESS]: User;
  [UserActionTypes.CLEAR_ERROR]: undefined;
  [UserActionTypes.CLEAR_USER]: undefined;
}>;

type User = {
  id: string;
  name: string;
  handle: string;
  email: string;
  catalog: any;
  collection: any;
  picture_uri: string;
  links: any;
  isArtist: boolean;
  isEmailVerified: boolean;
  accepts_system_emails: boolean;
};

type UserState = {
  user: User;
  authenticated: boolean;
  loading: boolean;
  error: Error;
  isMobile: boolean;
};

type UserContextDispatch = React.Dispatch<UserActions>;
type UserReducer = React.Reducer<UserState, UserActions>;
type UserContextType = [UserState, UserContextDispatch];

/*
 *
 *
 * Modal Context
 *
 *
 */

type ModalState = {
  pageIndex: number;
  title: string;
  backButton: boolean;
};

type ModalActions = ReducerActions<{
  [ModalActionTypes.INCREMENT]: undefined;
  [ModalActionTypes.DECREMENT]: undefined;
  [ModalActionTypes.SET_TITLE]: { title: string };
  [ModalActionTypes.HIDE_BACK_BUTTON]: undefined;
  [ModalActionTypes.SHOW_BACK_BUTTON]: undefined;
  [ModalActionTypes.RESET_INDEX]: undefined;
}>;

type ModalContextDispatch = React.Dispatch<ModalActions>;
type ModalReducer = React.Reducer<ModalState, ModalActions>;
type ModalContextType = {
  isOpen: boolean;
  modalType: string;
  modalVariables: any;
  openModal: (modalName: Modal, variables?: any) => void;
  closeModal: () => void;
  modalState: ModalState;
  dispatch: ModalContextDispatch;
};

/*
 *
 *
 * Music Player Context
 *
 *
 */

type MusicPlayer = {
  track: Tracks;
  playlist: any;
  i: number;
  queue: any[];
  error: any;
  loading: boolean;
  muted: boolean;
  playing: boolean;
  timeElapsed: number;
  duration: number;
  volume: number;
  prevVolume: number;
  repeat: boolean;
};

type MusicPlayerContextType = {
  player: MusicPlayer;
  setPlayer: React.Dispatch<SetStateAction<MusicPlayer>>;
  toggleMute: () => void;
  togglePlaying: () => void;
  updateVolume: (volume: any) => void;
  updateTimeElapsed: (timeElapsed: number) => void;
  updatePlayerWithTrack: (track: any) => void;
  updateQueue: (
    i: number,
    queue: Tracks[] = player.queue,
    space: Spaces = null,
  ) => void;
  nextButtonClick: () => void | (() => void);
  prevButtonClick: () => void;
  isMobile: boolean;
  isSafari: boolean;
  toggleRepeat: () => void;
  scrubValueRef: React.MutableRefObject<number>;
};

/*
 *
 *
 * Overlay Context
 *
 *
 */

type OverlayContextType = {
  overlayIsOpen: boolean;
  openOverlay: () => void;
  closeOverlay: () => void;
};

/*
 *
 *
 * Common Store Types
 *
 *
 */

type ReducerActions<T> =
  | ActionMap<T>[keyof ActionMap<T>]
  | PayloadActionMap<T>[keyof PayloadActionMap<T>];

type ActionMap<M extends { [index: string]: any }> = {
  [Key in keyof M]: M[Key] extends undefined
    ? {
        type: Key;
      }
    : never;
};

type PayloadActionMap<M extends { [index: string]: any }> = {
  [Key in keyof M]: M[Key] extends undefined
    ? never
    : {
        type: Key;
        payload: M[Key];
      };
};

interface ProviderProps {
  children: ReactNode;
}
