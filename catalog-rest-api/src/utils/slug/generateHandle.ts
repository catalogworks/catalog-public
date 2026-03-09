import {
  MAX_USER_HANDLE_LENGTH,
  MIN_USER_HANDLE_LENGTH,
} from "../../constants/settings";

export const generateUniqueHandle = (name: string) => {
  const baseName = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "") // Remove all characters except a-z, 0-9, and dash
    .replace(/^-+|-+$/g, ""); // Remove leading and trailing dashes
  return baseName
    .slice(0, MAX_USER_HANDLE_LENGTH)
    .padEnd(MIN_USER_HANDLE_LENGTH, "0");
};

export const generateUniqueHandleWithRandomSuffix = (name: string) => {
  const baseName = generateUniqueHandle(name);
  const availableSpace = MAX_USER_HANDLE_LENGTH - baseName.length;

  if (availableSpace <= 0) return baseName.slice(0, MAX_USER_HANDLE_LENGTH);

  const digitCount = Math.min(availableSpace, 4);
  const randomDigits = Math.floor(Math.random() * 10 ** digitCount)
    .toString()
    .padStart(digitCount, "0");

  return `${baseName}${randomDigits}`
    .padEnd(MIN_USER_HANDLE_LENGTH, "0")
    .slice(0, MAX_USER_HANDLE_LENGTH);
};
