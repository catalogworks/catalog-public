import type { ReleaseVisiblity } from "./bodies/uploadRelease";
import type { SupportedChainId } from "./chains";
import type { ReleaseType } from "./releaseTypes";

interface DiscordEmbedFooter {
  text: string;
  icon_url?: string;
}

interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

interface DiscordEmbed {
  author?: {
    name: string;
    url?: string;
    icon_url?: string;
  };
  title: string;
  url?: string;
  description?: string;
  color?: number;
  fields?: DiscordEmbedField[];
  thumbnail?: {
    url: string;
  };
  image?: {
    url: string;
  };
  footer?: DiscordEmbedFooter;
}

export interface DiscordWebhookPayload {
  username: string;
  avatar_url?: string;
  content: string;
  embeds: DiscordEmbed[];
}

export interface DiscordAlertMessage {
  isError: boolean;
  message: string;
  context?: string;
}

export interface DiscordNotificationPayload {
  release?: DiscordReleaseInfo;
  user?: DiscordUserInfo;
  recipient?: DiscordUserInfo;
  endpoint: EndpointNotificationOrigin;
  category: EndpointNotificationCategory;
  hasuraError: boolean;
  purchasePrice?: number;
  error?: {
    code: string;
    message: string;
  };
  notifyEng: boolean;
  chainId?: SupportedChainId;
}

export interface DiscordUserInfo {
  handle: string;
  name: string;
  profileLink: string;
}

export type EndpointNotificationOrigin =
  | "/purchaseCRAlbum"
  | "/purchaseCRTrack"
  | "/deployCRContract"
  | "/setupCRAlbum"
  | "/uploadRelease"
  | "/editRelease"
  | "/setupCRTrack"
  | "/withdrawUSDC";

export type EndpointNotificationCategory =
  | "Error Purchasing Album"
  | "Error Purchasing Track"
  | "Error Setting Up Track"
  | "Error Setting Up Album"
  | "Error Uploading Release"
  | "Error Editing Release"
  | "Error Deploying CR Contract"
  | "Low ETH Balance"
  | "Low USDC Balance"
  | "Error Withdrawing USDC"
  | "Purchased Track"
  | "Purchased Album"
  | "Uploaded Release"
  | "Unknown";

export interface DiscordReleaseInfo {
  releaseLink: string;
  profileLink: string;
  artist: string;
  title: string;
  track?: DiscordTrackInfo;
  numberOfTracks?: number;
  releaseType?: ReleaseType;
  visibility?: ReleaseVisiblity;
  releaseDate?: string;
}

export interface DiscordTrackInfo {
  trackLink: string;
  title: string;
}
