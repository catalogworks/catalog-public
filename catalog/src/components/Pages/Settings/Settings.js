// Components
import { Heading } from "theme-ui";
import BackButton from "@/components/buttons/back/BackButton";
import {
  StyledSaveButton,
  StyledSettings,
  StyledWalletAddress,
  StyledWethLink,
} from "./styles";

import TextInput from "@/components/styled/inputs/TextInput";
import Switch from "@/components/styled/inputs/Switch";
import Banner from "@/components/styled/info/Banner";

// Hooks
import { useContext, useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { useUsers } from "@/hooks/useUsers";

// Context
import { UserContext } from "store";

// Constants
import { RESTRICTED_HANDLE } from "@/constants/errors";
import {
  DISPLAY_NAME_ERR_MSG,
  EMAIL_ERR_MSG,
  HANDLE_ALPHA_NUM_ERR_MSG,
  HANDLE_FORBIDDEN_ERR_MSG,
  HANDLE_TAKEN_ERR_MSG,
  MAX_DISPLAY_NAME_LENGTH,
  MAX_HANDLE_LENGTH,
  MIN_DISPLAY_NAME_LENGTH,
  MIN_HANDLE_LENGTH,
} from "@/constants/user";

// Utils
import {
  validateDisplayName,
  validateEmail,
  validateHandle,
} from "@/utils/inputValidation";

const Settings = () => {
  const [userState] = useContext(UserContext);
  const { user, loading } = userState;
  const { address } = useAccount();
  const [error, setError] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [isValidName, setIsValidName] = useState(true);
  const [isValidHandle, setIsValidHandle] = useState(true);
  const [isValidEmail, setIsValidEmail] = useState(true);
  const [showErrorAtBottom, setShowErrorAtBottom] = useState(false);
  const { updateUserSettings } = useUsers();

  const [formData, setFormData] = useState({
    name: "",
    handle: "",
    email: "",
    accepts_system_emails: false,
  });

  const handleForbidden = error && error.type === RESTRICTED_HANDLE;
  const invalidHandleInput =
    !isValidHandle || error?.errors?.handle_taken || handleForbidden;

  useEffect(() => {
    const { name, handle, email, accepts_system_emails } = user;
    let updatedForm = {};
    if (name) updatedForm.name = name;
    if (handle) updatedForm.handle = handle;
    if (email) updatedForm.email = email;
    if (accepts_system_emails)
      updatedForm.accepts_system_emails = accepts_system_emails;
    setFormData({ ...formData, ...updatedForm });
  }, [user]);

  const validateInputData = (nameAttr, value) => {
    if (nameAttr === "name") {
      setIsValidName(validateDisplayName(value.trim()));
    } else if (nameAttr === "handle") {
      setIsValidHandle(validateHandle(value.trim()));
    } else {
      setIsValidEmail(validateEmail(value.trim()));
    }
  };

  const displayHandleErrorMessage = () => {
    if (!isValidHandle) {
      return HANDLE_ALPHA_NUM_ERR_MSG;
    } else if (error?.errors?.handle_taken) {
      return HANDLE_TAKEN_ERR_MSG;
    } else if (error?.type === RESTRICTED_HANDLE) {
      return HANDLE_FORBIDDEN_ERR_MSG;
    }
    return null;
  };

  const handleFormChange = ({ target: { value, name: nameAttr } }) => {
    if (nameAttr === "marketNotifications") {
      return setFormData({
        ...formData,
        accepts_system_emails: !formData.accepts_system_emails,
      });
    }
    validateInputData(nameAttr, value);
    setError(null);
    setShowErrorAtBottom(false);
    setFormData({ ...formData, [nameAttr]: value });
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setShowErrorAtBottom(false);
    setSavingSettings(true);
    setSettingsSaved(false);
    setError(null);

    const { name, handle, email, accepts_system_emails } = formData;

    const payload = {
      ...user,
      name: name.trim(),
      handle: handle.trim().toLowerCase(),
      email: email ? email.trim().toLowerCase() : null,
      accepts_system_emails,
    };

    try {
      await updateUserSettings(payload);
      setSavingSettings(false);
      setSettingsSaved(true);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err);
      setShowErrorAtBottom(true);
      setSavingSettings(false);
      setSettingsSaved(false);
    }
  };

  return (
    <StyledSettings onSubmit={handleSaveSettings}>
      <BackButton />
      <Heading mb={4}>Settings</Heading>
      <StyledWethLink />
      <TextInput
        label="Name"
        name="name"
        required={true}
        value={formData.name}
        invalidInput={!isValidName}
        errorMessage={DISPLAY_NAME_ERR_MSG}
        minLength={MIN_DISPLAY_NAME_LENGTH}
        maxLength={MAX_DISPLAY_NAME_LENGTH}
        onChange={handleFormChange}
        disabled={loading || savingSettings}
        caption="If you're an artist, your records will be minted using this name"
      />
      <TextInput
        label="Handle"
        name="handle"
        required={true}
        value={formData.handle}
        invalidInput={invalidHandleInput}
        errorMessage={displayHandleErrorMessage()}
        minLength={MIN_HANDLE_LENGTH}
        maxLength={MAX_HANDLE_LENGTH}
        onChange={handleFormChange}
        caption="Your handle determines your profile URL. Must be 3+ characters (letters, numbers, or dashes)."
        disabled={loading || savingSettings}
      />
      <TextInput
        label="Email"
        name="email"
        optional={true}
        value={formData.email}
        invalidInput={!isValidEmail}
        errorMessage={EMAIL_ERR_MSG}
        onChange={handleFormChange}
        disabled={loading || savingSettings}
      />
      <StyledWalletAddress address={address} />
      <Switch
        name="marketNotifications"
        value={formData.accepts_system_emails}
        label="Market notifications"
        tooltip={{
          id: "market-notifications",
          message:
            "Receive email notifications when you receive a bid, are outbid in an auction, or when someone buys your record.",
          title: "Market Notifications",
        }}
        disabled={!isValidEmail}
        onChange={handleFormChange}
      />
      <StyledSaveButton
        onClick={handleSaveSettings}
        disabled={loading || savingSettings}
        actionLoading={savingSettings}
      />
      {settingsSaved && (
        <Banner
          text="Settings saved"
          color="green"
          styles={{ mt: 5, width: "100%" }}
        />
      )}
      {showErrorAtBottom && (
        <Banner
          text={error?.message}
          color="red"
          styles={{ mt: 5, width: "100%" }}
        />
      )}
    </StyledSettings>
  );
};

export default Settings;
