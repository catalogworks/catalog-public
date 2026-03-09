// Constants
import {
  AMPLED,
  APPLE_MUSIC,
  AUDIUS,
  BANDCAMP,
  CATALOG,
  CRYPTOVOXELS,
  DECENTRALAND,
  DISCORD,
  FOUNDATION,
  INSTAGRAM,
  MATTER,
  MIRROR,
  OTHER,
  SOUNDCLOUD,
  SPOTIFY,
  SUPERRARE,
  SYNDICATE,
  TIDAL,
  TWITTER,
  YOUTUBE,
  ZORA,
} from "@/constants/links";

export const getLinkType = (url: string): string => {
  // strip out http/https
  const parsedUrl = url.replace(/(^\w+:|^)\/\//, "");

  if (parsedUrl.includes("ampled.com")) return AMPLED;
  else if (parsedUrl.includes("music.apple.com")) return APPLE_MUSIC;
  else if (parsedUrl.includes("audius.co")) return AUDIUS;
  else if (parsedUrl.includes("bandcamp.com")) return BANDCAMP;
  else if (parsedUrl.includes("catalog.works")) return CATALOG;
  else if (parsedUrl.includes("cryptovoxels.net")) return CRYPTOVOXELS;
  else if (parsedUrl.includes("decentraland.org")) return DECENTRALAND;
  else if (parsedUrl.includes("discord.gg")) return DISCORD;
  else if (parsedUrl.includes("foundation.app")) return FOUNDATION;
  else if (parsedUrl.includes("instagram.com")) return INSTAGRAM;
  else if (parsedUrl.includes("app.matter.online")) return MATTER;
  else if (parsedUrl.includes("mirror.xyz")) return MIRROR;
  else if (parsedUrl.includes("soundcloud.com")) return SOUNDCLOUD;
  else if (parsedUrl.includes("superrare.co")) return SUPERRARE;
  else if (parsedUrl.includes("syndicateprotocol.org")) return SYNDICATE;
  else if (parsedUrl.includes("open.spotify.com")) return SPOTIFY;
  else if (parsedUrl.includes("tidal.com")) return TIDAL;
  else if (parsedUrl.includes("twitter.com")) return TWITTER;
  else if (parsedUrl.includes("youtube.com")) return YOUTUBE;
  else if (parsedUrl.includes("zora.co")) return ZORA;
  else return OTHER;
};

export const setLinkType = (link) => {
  const type = getLinkType(link.url);
  return { ...link, type };
};

export const getIconForLink = (type: string): string => {
  const path = "/assets/icons/social/";

  switch (type) {
    case AMPLED:
      return path + "ampled.svg";
    case APPLE_MUSIC:
      return path + "apple.svg";
    case AUDIUS:
      return path + "audius.svg";
    case BANDCAMP:
      return path + "bandcamp.svg";
    case CATALOG:
      return path + "catalog.svg";
    case CRYPTOVOXELS:
      return path + "cryptovoxels.png";
    case DECENTRALAND:
      return path + "decentraland.svg";
    case DISCORD:
      return path + "discord.svg";
    case FOUNDATION:
      return path + "foundation.svg";
    case INSTAGRAM:
      return path + "instagram.svg";
    case MATTER:
      return path + "matter.svg";
    case MIRROR:
      return path + "mirror.svg";
    case SOUNDCLOUD:
      return path + "soundcloud.svg";
    case SPOTIFY:
      return path + "spotify.svg";
    case SUPERRARE:
      return path + "superrare.svg";
    case SYNDICATE:
      return path + "syndicate.svg";
    case TIDAL:
      return path + "tidal.svg";
    case TWITTER:
      return path + "twitter.svg";
    case YOUTUBE:
      return path + "youtube.svg";
    case ZORA:
      return path + "zora.svg";
    default:
      return path + "globe.svg";
  }
};

export const isValidUrl = (urlString: string): boolean => {
  const pattern = new RegExp(
    "((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|" + // domain name
      "((\\d{1,3}\\.){3}\\d{1,3}))" + // OR ip (v4) address
      "(\\:\\d+)?(\\/[-a-z\\d@%_.~+]*)*" + // port and path
      "(\\?[;&a-z\\d%_.~+=-]*)?" + // query string
      "(\\#[-a-z\\d_]*)?$",
    "i",
  ); // fragment locator
  return !!pattern.test(urlString);
};

export const ensureProtocol = (url: string): string => {
  const pattern = new RegExp("^((https|http)?:\\/\\/).*?");
  const hasPattern = !!pattern.test(url);
  return hasPattern ? url : "https://" + url;
};

export const etherscanLink = (txHash: string): string =>
  `https://etherscan.io/tx/${txHash}`;
