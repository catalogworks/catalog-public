type Weekday = "short" | "long" | "narrow";
type Month = "short" | "long" | "narrow" | "numeric" | "2-digit";
type Day = "numeric" | "2-digit";

const DATE_FORMAT: { weekday: Weekday; month: Month; day: Day } = {
  weekday: "short",
  month: "short",
  day: "numeric",
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const formatDate = (dateInput, showTimePrefix = false): string => {
  const date = new Date(dateInput);
  let timePrefix = "";

  if (showTimePrefix) {
    timePrefix = date.toLocaleTimeString(navigator.language, {
      hour: "2-digit",
      minute: "2-digit",
    });
    timePrefix = timePrefix.replace(" AM", "am").replace(" PM", "pm") + " ";
    if (timePrefix.charAt(0) == "0") timePrefix = timePrefix.slice(1);
  }

  const formattedDate =
    timePrefix +
    `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  return formattedDate;
};

export const currentDate = (): string => {
  const date = new Date();
  return date.toLocaleDateString("en-US", DATE_FORMAT);
};

export const getCurrentUtcTimestamp = () => {
  const now = new Date();
  const isoString = now.toISOString();
  const datePart = isoString.split("T")[0]; // Extracts YYYY-MM-DD
  const timePart = isoString.split("T")[1].slice(0, -1); // Extracts HH:mm:ss.sss
  return `${datePart}T${timePart}+00:00`;
};

const fmt = (num: number): string => {
  if (!num) return "00";
  else if (num < 10) return "0" + num;
  else return String(num);
};

export const formatCountdown = (timeUntilEnd: number): string => {
  const hours = Math.floor(timeUntilEnd / (1000 * 60 * 60));
  const minutes = Math.floor((timeUntilEnd % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeUntilEnd % (1000 * 60)) / 1000);
  const formattedDate = fmt(hours) + ":" + fmt(minutes) + ":" + fmt(seconds);
  return formattedDate;
};
