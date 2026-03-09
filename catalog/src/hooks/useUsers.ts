// Utils
import { makeGqlRequest, makeRequest } from "@/utils/services";
import { setJWT } from "@/utils/auth";
import jwt_decode from "jwt-decode";
import {
  constructProfilePictureFilePath,
  uploadImageToFilebase,
} from "@/utils/upload";

// Hooks
import { useContext, useState } from "react";
import { useSignMessage } from "wagmi";

// Context
import { UserContext } from "@/store/UserContext";
import { ModalContext } from "@/store/ModalContext";

// Constants
import { CHECK_USER_INFO_FOR_UNIQUENESS } from "@/gql/queries";
import { WALLET_CONFIRMATION_MODAL } from "@/constants/modals";
import { UNSIGNED_MSG } from "@/constants/web3/web3";
import { RESTRICTED_HANDLES } from "@/constants/user";
import {
  JWT_NOT_GENERATED_ERR,
  RESTRICTED_HANDLE_ERR,
  USER_ALREADY_EXISTS_ERR,
  USER_NOT_UPDATED_ERR,
} from "@/constants/errors";

// Types
import { UserActionTypes } from "@/types/enums/actions";

export const useUsers = () => {
  const [message] = useState(`${UNSIGNED_MSG} \n - ${new Date().getTime()}`);
  const [, userDispatch] = useContext(UserContext);
  const { openModal, closeModal } = useContext(ModalContext);
  const { signMessageAsync } = useSignMessage();

  const createUser = async (userInfo) => {
    userDispatch({ type: UserActionTypes.USER_LOADING });

    await validateNewUser(userInfo);

    openModal(WALLET_CONFIRMATION_MODAL);

    // * send sig + userInfo & create user
    const signature = await signMessageAsync({ message, account: userInfo.id });

    closeModal();

    try {
      // Get JWT from api
      const { token } = await makeRequest({
        url: "/api/createUser",
        method: "POST",
        payload: {
          signature,
          rawMessage: message,
          userInfo,
        },
      });

      // If JWT successfully recieved,
      // Set JWT and set user from token in Global State
      if (token) {
        setJWT(token);
        // @ts-ignore
        const { user } = jwt_decode(token);
        userDispatch({ type: UserActionTypes.USER_SUCCESS, payload: user });
        return user;
      }

      // If no token, then throw error
      throw JWT_NOT_GENERATED_ERR;
    } catch (err) {
      console.error("createUser error:", err);
      userDispatch({ type: UserActionTypes.USER_ERROR, payload: err });
      throw err;
    }
  };

  const validateNewUser = async (user) => {
    if (RESTRICTED_HANDLES.includes(user.handle)) {
      throw RESTRICTED_HANDLE_ERR;
    }

    const { id, handle } = user;

    const { catalog_users: users } = await makeGqlRequest(
      CHECK_USER_INFO_FOR_UNIQUENESS,
      {
        id: id,
        handle: handle,
      },
    );

    const addressTaken = users.find((u) => u.id === id);
    const handleTaken = users.find((u) => u.handle === handle);

    if (addressTaken) {
      // @ts-ignore
      USER_ALREADY_EXISTS_ERR.errors.address_taken = true;
    }
    if (handleTaken) {
      // @ts-ignore
      USER_ALREADY_EXISTS_ERR.errors.handle_taken = true;
    }

    if (addressTaken || handleTaken) {
      userDispatch({ type: UserActionTypes.USER_NOT_LOADING });
      throw USER_ALREADY_EXISTS_ERR;
    }

    return;
  };

  const constructPayloadProfile = async (formData) => {
    const { user, imageFile } = formData;

    let uploadedImageCid: string;
    if (imageFile) {
      const imagePath = constructProfilePictureFilePath(
        user.id,
        imageFile.type,
      );

      uploadedImageCid = await uploadImageToFilebase(imageFile, imagePath);
    }
    const filteredLinks = user.links.filter((link) => link.url.length > 0);

    const payload = {
      id: user.id,
      name: user.name,
      description: user.description,
      picture_uri: uploadedImageCid
        ? `ipfs://${uploadedImageCid}`
        : user.picture_uri,
      links: filteredLinks,
    };

    return payload;
  };

  const updateUserSettings = async (user) => {
    userDispatch({ type: UserActionTypes.USER_LOADING });

    // Construct payload
    const payload = {
      id: user.id,
      email: user.email,
      handle: user.handle,
      name: user.name,
      accepts_system_emails: user.accepts_system_emails,
    };

    // Verify against restricted handles
    if (RESTRICTED_HANDLES.includes(user.handle)) {
      userDispatch({ type: UserActionTypes.USER_NOT_LOADING });
      throw RESTRICTED_HANDLE_ERR;
    }

    // POST updated user to api and get updated user
    try {
      const { user } = await makeRequest({
        url: "/api/updateUserSettings",
        method: "POST",
        payload,
      });

      // Update user context
      if (user) {
        userDispatch({
          type: UserActionTypes.USER_SUCCESS,
          payload: user,
        });
        return user;
      }

      // If no user was received, then throw error
      throw USER_NOT_UPDATED_ERR;
    } catch (err) {
      console.error("hooks/useUsers.ts - updateUserSettings()", {
        err,
      });
      userDispatch({
        type: UserActionTypes.USER_SUCCESS,
        payload: user,
      });
      throw err;
    }
  };

  const updateUserProfile = async (formData) => {
    userDispatch({ type: UserActionTypes.USER_LOADING });
    const payload = await constructPayloadProfile(formData);
    try {
      // POST updated user to api and get updated user
      const { user: updatedUser } = await makeRequest({
        url: "/api/updateUserProfile",
        method: "POST",
        payload,
      });

      // Update user context
      if (updatedUser) {
        userDispatch({
          type: UserActionTypes.USER_SUCCESS,
          payload: updatedUser,
        });
        return updatedUser;
      }

      // If no user was received, then throw error
      throw USER_NOT_UPDATED_ERR;
    } catch (err) {
      console.error("hooks/useUsers.ts - updateUserProfile()", {
        err,
      });
      userDispatch({ type: UserActionTypes.USER_ERROR, payload: err });
      throw err;
    }
  };

  return { createUser, updateUserSettings, updateUserProfile };
};
