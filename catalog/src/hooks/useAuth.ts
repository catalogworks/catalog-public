// Utils
import * as Sentry from "@sentry/nextjs";
import { getUserProfileById } from "@/utils/api/user";
import { makeRequest } from "@/utils/services";
import { clearJWT, decodeJWT, setJWT } from "@/utils/auth";
import jwt_decode from "jwt-decode";

// Hooks
import { useContext, useState, useEffect, useCallback } from "react";
import {
  type Connector,
  useAccount,
  useAccountEffect,
  useConnect,
  useDisconnect,
  usePublicClient,
  useSignMessage,
} from "wagmi";

// Context
import { UserContext } from "@/store/UserContext";
import { ModalContext } from "@/store/ModalContext";

// Constants
import {
  ADDRESS_NOT_FOUND_ERR,
  JWT_NOT_FOUND,
  USER_NOT_IN_JWT_ERR,
} from "@/constants/errors";
import { WALLET_CONFIRMATION_MODAL } from "@/constants/modals";
import { UNSIGNED_MSG } from "@/constants/web3/web3";

// Types
import { UserActionTypes } from "@/types/enums/actions";
import type { User } from "@/types/store";

export const useAuth = () => {
  const [, userDispatch] = useContext(UserContext);
  const { openModal, closeModal } = useContext(ModalContext);
  const [message] = useState(`${UNSIGNED_MSG} \n - ${new Date().getTime()}`);
  const [currentAddress, setCurrentAddress] = useState(<string | null>null);

  useAccountEffect({
    onDisconnect() {
      logout();
    },
  });

  const { address } = useAccount();
  const { disconnect } = useDisconnect();
  const publicClient = usePublicClient();
  const { connectAsync } = useConnect();
  const { signMessageAsync } = useSignMessage();

  const login = async (connector: Connector) => {
    userDispatch({ type: UserActionTypes.USER_LOADING });
    try {
      const { accounts } = await connectAsync({ connector });
      const id = accounts[0];
      const existingUser = await getUserProfileById(id.toLowerCase());
      if (!existingUser) {
        throw ADDRESS_NOT_FOUND_ERR;
      }
      openModal(WALLET_CONFIRMATION_MODAL);
      const signature = await signMessageAsync({ message, account: id });
      closeModal();
      const { token } = await makeRequest({
        url: "/api/login",
        method: "POST",
        payload: { signature, rawMessage: message, address: id.toLowerCase() },
      });
      if (token) {
        setJWT(token);
        const { user } = jwt_decode<{ user: User }>(token);
        return userDispatch({
          type: UserActionTypes.USER_SUCCESS,
          payload: user,
        }) as unknown as User;
      }
      throw new Error("No JWT Generated");
    } catch (error) {
      console.error({ error });
      userDispatch({ type: UserActionTypes.USER_ERROR, payload: error });
      throw error;
    }
  };

  const logout = useCallback(async () => {
    disconnect();
    clearJWT();
    userDispatch({ type: UserActionTypes.CLEAR_USER });
  }, [disconnect, userDispatch]);

  const loginAttempt = !currentAddress;
  const switchAccounts = address && currentAddress !== address;
  const disconnectsWallet = currentAddress && !address;

  useEffect(() => {
    if (loginAttempt) {
      setCurrentAddress(address);
    } else if (switchAccounts || disconnectsWallet) {
      setCurrentAddress(null);
      logout();
    }
  }, [loginAttempt, switchAccounts, disconnectsWallet, address, logout]);

  const validateToken = async () => {
    const { tokenVerified } = await makeRequest({
      url: "/api/verifyToken",
      method: "GET",
    });
    if (!tokenVerified) {
      throw new Error("token invalid");
    }
  };

  const checkCachedLogin = async () => {
    // Check for JWT before validating
    try {
      const jwt = decodeJWT();
      if (!jwt) {
        // Handle the situation where there's no JWT (no user logged in)
        userDispatch({ type: UserActionTypes.CLEAR_USER });
        return;
      }
    } catch (err) {
      // console.error('checkCachedLogin', { err })
      userDispatch({ type: UserActionTypes.CLEAR_USER });
      return;
    }
    if (publicClient) {
      try {
        await validateToken();
        const jwt = decodeJWT() as { user: Partial<User> };
        if (!jwt.user) {
          throw USER_NOT_IN_JWT_ERR;
        }
        const bearer = `Bearer ${jwt}`;
        const { data: minimalUser } = await makeRequest({
          url: "/api/getMinimalUser",
          method: "GET",
          payload: { bearer },
        });
        if (!minimalUser) {
          throw ADDRESS_NOT_FOUND_ERR;
        }
        return userDispatch({
          type: UserActionTypes.USER_SUCCESS,
          payload: minimalUser,
        });
      } catch (err) {
        Sentry.captureException(err);
        console.error("checkCachedLogin", { err });
        if (err?.type === JWT_NOT_FOUND) {
          console.error("JWT not found");
        }
        userDispatch({ type: UserActionTypes.USER_ERROR, payload: err });
        return logout();
      }
    }
    userDispatch({ type: UserActionTypes.USER_NOT_LOADING });
  };

  return { login, logout, checkCachedLogin };
};
