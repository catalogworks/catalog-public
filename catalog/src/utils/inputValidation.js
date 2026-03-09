import { ALPHA_NUM_PATTERN_NO_SPACE, EMAIL_PATTERN } from "@/constants/forms";
import {
  MIN_DISPLAY_NAME_LENGTH,
  MAX_DISPLAY_NAME_LENGTH,
  MIN_HANDLE_LENGTH,
  MAX_HANDLE_LENGTH,
} from "@/constants/user";

export const validateEmail = (email) => {
  return email.length === 0 || EMAIL_PATTERN.test(email);
};

export const validateDisplayName = (name) => {
  return (
    name.length >= MIN_DISPLAY_NAME_LENGTH &&
    name.length <= MAX_DISPLAY_NAME_LENGTH
  );
};

export const validateHandle = (handle) => {
  return (
    ALPHA_NUM_PATTERN_NO_SPACE.test(handle) &&
    handle.length >= MIN_HANDLE_LENGTH &&
    handle.length <= MAX_HANDLE_LENGTH
  );
};
