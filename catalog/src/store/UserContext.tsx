import { createContext, useEffect, useReducer } from "react";
import { UNHANDLED_USER_ACTION } from "@/constants/errors";
import useWindowSize from "@/hooks/useWindowResize";
import { UserActionTypes } from "@/types/enums/actions";
import {
  User,
  UserState,
  UserReducer,
  ProviderProps,
  UserContextDispatch,
  UserContextType,
  UserActions,
} from "@/types/store";

const DEFAULT_USER: User = {
  id: null,
  name: null,
  handle: null,
  email: null,
  catalog: null,
  collection: null,
  picture_uri: null,
  links: null,
  isArtist: null,
  isEmailVerified: null,
  accepts_system_emails: null,
};

const initialState: UserState = {
  user: DEFAULT_USER,
  authenticated: false,
  loading: true,
  error: null,
  isMobile: null,
};

const reducer: UserReducer = (state: UserState, action: UserActions) => {
  switch (action.type) {
    case UserActionTypes.USER_DEVICE:
      return { ...state, isMobile: action.payload };
    case UserActionTypes.USER_LOADING:
      return { ...state, loading: true };
    case UserActionTypes.USER_NOT_LOADING:
      return { ...state, loading: false };
    case UserActionTypes.USER_ERROR:
      console.log(UserActionTypes.USER_ERROR);
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    case UserActionTypes.USER_SUCCESS:
      return {
        ...state,
        user: {
          ...action.payload,
        },
        loading: false,
        error: null,
        authenticated: true,
      };
    case UserActionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
    case UserActionTypes.CLEAR_USER:
      return {
        ...state,
        user: initialState.user,
        loading: false,
        authenticated: false,
      };
    default:
      throw UNHANDLED_USER_ACTION;
  }
};

const UserContextProvider = ({ children }: ProviderProps) => {
  const [state, dispatch] = useReducer<UserReducer>(reducer, initialState);

  const [w] = useWindowSize(); // TODO - fix this hook

  useEffect(() => {
    let isMobile = !!navigator.userAgent.toLowerCase().match(/mobile/i);

    if (!isMobile && w && w < 650) isMobile = true;

    if (state.isMobile !== isMobile) {
      dispatch({ type: UserActionTypes.USER_DEVICE, payload: isMobile });
    }
  }, [w, state.isMobile]);

  return (
    <UserContext.Provider value={[state, dispatch]}>
      {children}
    </UserContext.Provider>
  );
};

export const UserContext = createContext<UserContextType>([
  initialState,
  {} as UserContextDispatch,
]);

export default UserContextProvider;
