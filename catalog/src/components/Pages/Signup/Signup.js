import { Box, Grid } from "theme-ui";
import * as Sentry from "@sentry/nextjs";
import mixpanel from "mixpanel-browser";
import { StyledHeader, StyledWalletInfo } from "./styles";
import ActionButton from "components/styled/buttons/ActionButton";
import TextInput from "components/styled/inputs/TextInput";
import Banner from "components/styled/info/Banner";

// Context
import { ModalContext } from "store";

// Hooks
import { useContext, useMemo, useState } from "react";
import { useRouter } from "next/router";

// Utils
import {
  validateDisplayName,
  validateEmail,
  validateHandle,
} from "utils/inputValidation";

// Constants
import {
  DISPLAY_NAME_ERR_MSG,
  EMAIL_ERR_MSG,
  HANDLE_ALPHA_NUM_ERR_MSG,
  HANDLE_TAKEN_ERR_MSG,
  MAX_DISPLAY_NAME_LENGTH,
  MAX_HANDLE_LENGTH,
  MIN_DISPLAY_NAME_LENGTH,
  MIN_HANDLE_LENGTH,
} from "constants/user";

import { CONNECT_MODAL } from "constants/modals";
import { RESTRICTED_HANDLE } from "constants/errors";
import { useAccount } from "wagmi";
import { useUsers } from "../../../hooks/useUsers";

const initialInputState = {
  displayName: "",
  handle: "",
  email: "",
};

const Signup = () => {
  const [inputData, setInputData] = useState(initialInputState);
  const [creatingUser, setCreatingUser] = useState(false);
  const [userCreationError, setUserCreationError] = useState(null);
  const [isValidDisplayName, setIsValidDisplayName] = useState(true);
  const [isValidHandle, setIsValidHandle] = useState(true);
  const [isValidEmail, setIsValidEmail] = useState(true);
  const [showErrorAtBottom, setShowErrorAtBottom] = useState(false);

  const { address } = useAccount();

  const { openModal, closeModal } = useContext(ModalContext);

  const isRequiredFieldEmpty = useMemo(
    () => inputData.displayName === "" || inputData.handle === "",
    [inputData],
  );

  const handleForbidden = useMemo(
    () => userCreationError && userCreationError.type === RESTRICTED_HANDLE,
    [userCreationError],
  );

  const invalidHandleInput = useMemo(
    () =>
      !isValidHandle ||
      userCreationError?.errors?.handle_taken ||
      handleForbidden,
    [isValidHandle, userCreationError, handleForbidden],
  );

  const readyToCreateAccount = useMemo(
    () =>
      isValidDisplayName &&
      isValidHandle &&
      isValidEmail &&
      !isRequiredFieldEmpty &&
      address &&
      !creatingUser,
    [
      isValidDisplayName,
      isValidHandle,
      isValidEmail,
      isRequiredFieldEmpty,
      address,
      creatingUser,
    ],
  );

  const { createUser } = useUsers();
  const router = useRouter();

  const validateInputData = (nameAttr, value) => {
    if (nameAttr === "displayName") {
      setIsValidDisplayName(validateDisplayName(value.trim()));
    } else if (nameAttr === "handle") {
      setIsValidHandle(validateHandle(value.trim()));
    } else {
      setIsValidEmail(validateEmail(value.trim()));
    }
  };

  // TODO: dynamically fetch handle taken and forbidden on user input
  const displayHandleErrorMessage = () => {
    if (!isValidHandle) {
      return HANDLE_ALPHA_NUM_ERR_MSG;
    }
    if (userCreationError?.errors?.handle_taken) {
      return HANDLE_TAKEN_ERR_MSG;
    }
  };

  const handleChange = ({ target: { value, name: nameAttr } }) => {
    setInputData((inputData) => ({ ...inputData, [nameAttr]: value }));
    validateInputData(nameAttr, value);
    setShowErrorAtBottom(false);
    if (userCreationError) {
      setUserCreationError(null);
    }
  };

  const createAccount = async () => {
    setUserCreationError(false);
    setCreatingUser(true);

    const newUser = {
      id: address.toLowerCase(),
      name: inputData.displayName.trim(),
      handle: inputData.handle.trim().toLowerCase(),
      email: inputData.email ? inputData.email.trim() : null,
    };

    try {
      const user = await createUser(newUser);
      mixpanel.track("user created", { address: user.id });
      router.push(`/${user.handle}`);
    } catch (err) {
      Sentry.captureException(err);
      if (!err.message.includes("User rejected the request")) {
        setUserCreationError(err);
      } // ignore MM signature rejection error 🦊
      console.error("Failed to create user", err);
      setCreatingUser(false);
      setShowErrorAtBottom(true);
      closeModal();
    }
  };

  return (
    <Grid sx={{ placeItems: "center" }}>
      <Box sx={{ py: [6, 7], maxWidth: 500, width: "100%", px: 6 }}>
        <StyledHeader />

        <TextInput
          label="Name"
          name="displayName"
          required={true}
          value={inputData.displayName}
          invalidInput={!isValidDisplayName}
          errorMessage={DISPLAY_NAME_ERR_MSG}
          minLength={MIN_DISPLAY_NAME_LENGTH}
          maxLength={MAX_DISPLAY_NAME_LENGTH}
          onChange={handleChange}
          caption="If you're an artist, your records will be minted using this name"
        />

        <TextInput
          label="Handle"
          name="handle"
          required={true}
          value={inputData.handle}
          invalidInput={invalidHandleInput}
          errorMessage={displayHandleErrorMessage()}
          minLength={MIN_HANDLE_LENGTH}
          maxLength={MAX_HANDLE_LENGTH}
          onChange={handleChange}
          caption="Your handle determines your profile URL. Must be 3+ characters (letters, numbers, or dashes)."
        />

        <TextInput
          label="Email"
          name="email"
          optional={true}
          value={inputData.email}
          invalidInput={!isValidEmail}
          errorMessage={EMAIL_ERR_MSG}
          onChange={handleChange}
          caption="Add your email to get market notifications, new music, and Catalog updates."
        />

        <StyledWalletInfo
          address={address}
          openConnectModal={() => openModal(CONNECT_MODAL)}
        />

        <ActionButton
          onClick={createAccount}
          actionLoading={creatingUser}
          disabled={!readyToCreateAccount}
          defaultText="Create account"
          loadingText="Creating account"
        />

        {showErrorAtBottom && (
          <Banner
            text={userCreationError.message}
            color="red"
            styles={{ mt: 5, width: "100%" }}
          />
        )}
      </Box>
    </Grid>
  );
};

export default Signup;
