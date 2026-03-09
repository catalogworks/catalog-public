import type {
  DiscordNotificationPayload,
  DiscordReleaseInfo,
  DiscordTrackInfo,
  DiscordUserInfo,
  DiscordWebhookPayload,
  EndpointNotificationCategory,
  EndpointNotificationOrigin,
} from "../../types/discord";
import {
  discordAlertWebhookEndpoint,
  discordRoleId,
} from "../../constants/discord";
import { getReleaseInfoForError } from "../../queries/getReleaseInfoForError";
import type { CustomError } from "../jobs/jobErrors";
import { getTrackInfoForError } from "../../queries/getTrackInfoForError";
import { getUserHandle } from "../../queries/getUserHandle";
import type { SupportedChainId } from "../../types/chains";
import type { ReleaseType } from "../../types/releaseTypes";
import type { ReleaseVisiblity } from "../../types/bodies/uploadRelease";

const CATALOG_ALERTS_URL =
  process.env.CATALOG_ALERTS_URL || "http://localhost:8082";

const discordEmbedColors = {
  aqua: 1752220,
  green: 5763719,
  blue: 3447003,
  purple: 10181046,
  gold: 15844367,
  orange: 15105570,
  red: 15548997,
  grey: 9807270,
  yellow: 16776960,
} as const;

export const alertDiscordForLowBalance = async (
  balance: string,
  network: string,
) => {
  const payload: DiscordWebhookPayload = {
    username: "CR ENGINE BUDDY",
    content: `**alerting: <@&${discordRoleId}>**`,
    embeds: [
      {
        title: "Arweave balance is running low",
        description: `Please call /fundArweave manually with at least 0.05 eth`,
        color: discordEmbedColors.red,
        fields: [
          {
            name: "Current Irys Balance",
            value: `${balance} eth`,
            inline: true,
          },
          {
            name: "Network",
            value: `${network}`,
            inline: true,
          },
        ],
      },
    ],
  };

  await sendEngineAlertToDiscord(payload);
};

export const alertDiscordFundRequest = async (
  fundAmount: string,
  network: string,
) => {
  const payload: DiscordWebhookPayload = {
    username: "CR ENGINE BUDDY",
    content: `**alerting: <@&${discordRoleId}>**`,
    embeds: [
      {
        title: "Arweave Funding Initiated",
        description: `This will take some time to register in arweave`,
        color: discordEmbedColors.green,
        fields: [
          {
            name: "Amount",
            value: `${fundAmount} eth`,
            inline: true,
          },
          {
            name: "Network",
            value: `${network}`,
            inline: true,
          },
        ],
      },
    ],
  };

  await sendEngineAlertToDiscord(payload);
};

export const sendEngineAlertToDiscord = async (
  payload: DiscordWebhookPayload,
) => {
  const webhookURL = discordAlertWebhookEndpoint;

  try {
    if (!webhookURL) {
      throw new Error("Discord webhook URL not found");
    }

    const bodyPaylod = JSON.stringify(payload);

    const response = await fetch(webhookURL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: bodyPaylod,
    });

    if (!response.ok) {
      console.error("failure response:", response);
      throw new Error(
        `Failed to send Discord webhook, status: ${response.status}`,
      );
    }

    return response;
  } catch (error) {
    console.error("Error sending Discord webhook:", error);
  }
};

const getEndpointErrorCategory = (
  origin: EndpointNotificationOrigin,
): EndpointNotificationCategory => {
  switch (origin) {
    case "/purchaseCRAlbum":
      return "Error Purchasing Album";
    case "/purchaseCRTrack":
      return "Error Purchasing Track";
    case "/deployCRContract":
      return "Error Deploying CR Contract";
    case "/setupCRAlbum":
      return "Error Setting Up Album";
    case "/setupCRTrack":
      return "Error Setting Up Track";
    case "/uploadRelease":
      return "Error Uploading Release";
    case "/editRelease":
      return "Error Editing Release";
    default:
      return "Unknown";
  }
};

const fetchReleaseForDiscord = async (
  releaseId: string,
  trackId?: string,
): Promise<DiscordReleaseInfo | undefined> => {
  const release = await getReleaseInfoForError(releaseId, undefined, true);
  if (!release) {
    return undefined;
  }
  const { short_url, tracks, title, creator } = release;
  const releaseLink = `http://catalog.works/${creator.handle}/release/${short_url}`;
  const profileLink = `http://catalog.works/${creator.handle}`;
  let track: DiscordTrackInfo | undefined = undefined;
  if (trackId) {
    const trackResult = tracks.find((x) => x.track.id === trackId);
    if (trackResult) {
      track = {
        trackLink: `http://catalog.works/${creator.handle}/release/${short_url}/${trackResult.track.short_url}`,
        title: trackResult.track.title,
      };
    }
  }
  return {
    artist: creator.name,
    releaseLink,
    profileLink,
    title,
    track,
  };
};

const fetchTrackForDiscord = async (
  trackId: string,
): Promise<DiscordReleaseInfo | undefined> => {
  const track = await getTrackInfoForError(trackId, undefined, true);
  if (!track) {
    return undefined;
  }
  const { short_url, release, title, artist } = track;
  if (!release) {
    return undefined;
  }
  const releaseLink = `https://catalog.works/${artist.handle}/release/${release[0].short_url}`;
  const profileLink = `https://catalog.works/${artist.handle}`;
  const trackInfo = {
    trackLink: `http://catalog.works/${artist.handle}/release/${short_url}/${track.short_url}`,
    title: track.title,
  };
  return {
    artist: artist.name,
    releaseLink,
    profileLink,
    title,
    track: trackInfo,
  };
};

const fetchUserForDiscord = async (
  userId: string,
): Promise<DiscordUserInfo | undefined> => {
  const user = await getUserHandle(userId);

  if (!user) {
    return undefined;
  }

  return {
    handle: user.handle,
    name: user.name,
    profileLink: `https://catalog.works/${user.handle}`,
  };
};

const fetchAlertData = async ({
  releaseId,
  trackId,
  userId,
  recipientId,
  numberOfTracks,
  releaseType,
  releaseVisibility,
  releaseDate,
}: {
  releaseId?: string;
  trackId?: string;
  userId?: string;
  recipientId?: string;
  numberOfTracks?: number;
  releaseType?: ReleaseType;
  releaseVisibility?: ReleaseVisiblity;
  releaseDate?: string;
}) => {
  let discordReleaseInfo: DiscordReleaseInfo | undefined = undefined;
  let discordUserInfo: DiscordUserInfo | undefined = undefined;
  let discordRecipientInfo: DiscordUserInfo | undefined = undefined;
  let hasuraError = false;
  try {
    if (releaseId) {
      discordReleaseInfo = await fetchReleaseForDiscord(releaseId, trackId);
    } else if (trackId) {
      discordReleaseInfo = await fetchTrackForDiscord(trackId);
    } else if (userId) {
      discordUserInfo = await fetchUserForDiscord(userId);
    }

    if (recipientId) {
      discordRecipientInfo = await fetchUserForDiscord(recipientId);
    }
  } catch (error) {
    hasuraError = true;
  }

  if (discordReleaseInfo) {
    discordReleaseInfo.numberOfTracks = numberOfTracks;
    discordReleaseInfo.releaseType = releaseType;
    discordReleaseInfo.visibility = releaseVisibility;
    discordReleaseInfo.releaseDate = releaseDate;
  }

  return {
    discordReleaseInfo,
    discordRecipientInfo,
    discordUserInfo,
    hasuraError,
  };
};

export const notifyDiscord = async (
  endpoint: EndpointNotificationOrigin,
  error: CustomError | undefined,
  {
    numberOfTracks,
    releaseType,
    notifyEng,
    releaseId,
    trackId,
    userId,
    chainId,
    recipientId,
    purchasePrice,
    releaseVisibility,
    releaseDate,
  }: {
    notifyEng: boolean;
    releaseId?: string;
    trackId?: string;
    userId?: string;
    recipientId?: string;
    chainId?: SupportedChainId;
    purchasePrice?: number;
    numberOfTracks?: number;
    releaseType?: ReleaseType;
    releaseVisibility?: ReleaseVisiblity;
    releaseDate?: string;
  },
  category = getEndpointErrorCategory(endpoint),
) => {
  const {
    discordReleaseInfo,
    discordUserInfo,
    discordRecipientInfo,
    hasuraError,
  } = await fetchAlertData({
    releaseId,
    trackId,
    userId,
    recipientId,
    numberOfTracks,
    releaseType,
    releaseVisibility,
    releaseDate,
  });

  const payload: DiscordNotificationPayload = {
    release: discordReleaseInfo,
    user: discordUserInfo,
    recipient: discordRecipientInfo,
    category: category || getEndpointErrorCategory(endpoint),
    endpoint,
    hasuraError,
    error: error && {
      code: error.code,
      message: error.messageText,
    },
    notifyEng,
    chainId,
    purchasePrice,
  };

  // send to centralized notification server
  sendErrorNotification(payload);
};

export const sendErrorNotification = async (
  payload: DiscordNotificationPayload,
) => {
  console.log("sending discord alert payload:", payload);

  try {
    const res = await fetch(`${CATALOG_ALERTS_URL}/catalogRestApi`, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: {
        "content-type": "application/json",
      },
    });
    if (!res.ok) {
      console.error("Error sending alert");
    }
  } catch (e) {
    console.error("Error sending alert", e);
  }
};
