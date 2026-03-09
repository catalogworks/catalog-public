// Utils
import { getIpfsUri } from "./ipfs";
import { getAvatarUri } from "./users";
import { formatDurationIso8601 } from "./player";

// Constants
import { MARKETPLACE_URL, CATALOG_OG_IMAGE } from "@/constants/links";
import { ALBUM, PLAYLIST } from "@/constants/playlist";

// Types
import type {
  Links,
  Playlists,
  Tracks,
  Users,
} from "@/types/__generated__/hasura/types";

export const getTrackDetailJsonLd = (track: Tracks, url: string) => {
  const audio = getIpfsUri(track.ipfs_hash_lossy_audio);
  const name = `${track.artist.name} - ${track.title}`;
  const image = getIpfsUri(track.ipfs_hash_lossy_artwork);
  const duration = formatDurationIso8601(track.duration);
  const html = {
    "@context": "https://schema.org/",
    "@type": "MusicRecording",
    name,
    description: track.description,
    datePublished: track.created_at,
    image,
    duration,
    byArtist: {
      "@type": "MusicGroup",
      name: track.artist.name,
    },
    audio,
    url,
  };

  return JSON.stringify(html);
};

// Returns an array (max size: 6) of URLs to a user's records if they exist, or their spaces if they exist
export const getSignificantLinksForUser = (user: Users): string[] => {
  let significantLinks = null;

  if (user?.catalog.length) {
    significantLinks = user.catalog.map(
      (record) => MARKETPLACE_URL + user.handle + "/" + record.short_url,
    );
  } else if (user?.playlists.length) {
    significantLinks = user.playlists.map(
      (space) => MARKETPLACE_URL + "spaces/" + space.id,
    );
  }

  return significantLinks?.slice(0, 6);
};

export const getProfileMetaData = (user: Users, id: string, url: string) => {
  const title = user?.name || id;
  const name = user?.handle ? "@" + user?.handle : id.slice(0, 6) + "...";
  const description = name + " on Catalog";
  const avatar = getAvatarUri(user);
  const significantLinks = user ? getSignificantLinksForUser(user) : null;

  const ghostUser = !user && {
    name: id,
    description,
    links: null,
  };

  const __html = getProfileJsonLd(user ?? ghostUser, significantLinks, url);

  return {
    title,
    description,
    url,
    avatar: avatar ?? CATALOG_OG_IMAGE,
    __html,
  };
};

export type GhostUser = {
  name: string;
  description: string;
  links: Links[];
};

export const getProfileJsonLd = (
  user: Users | GhostUser,
  significantLinks: string[],
  url: string,
) => {
  const avatar = getAvatarUri(user);
  const userLinks = user.links?.map((l: Links) => l.url);

  const html = {
    "@context": "https://schema.org/",
    "@type": "ProfilePage",
    name: user.name,
    description: user.description,
    image: avatar ?? CATALOG_OG_IMAGE,
    sameAs: userLinks,
    significantLink: significantLinks,
    url,
  };

  return JSON.stringify(html);
};

export const getPlaylistJsonLd = (
  playlist: Playlists,
  alternativeHeadline: string,
  url: string,
) => {
  const tracks = playlist.tracks.map((t) => ({
    "@type": "MusicRecording",
    name: t.track.title,
    byArtist: {
      "@type": "MusicGroup",
      name: t.track.artist.name,
    },
    image: getIpfsUri(t.track.ipfs_hash_lossy_artwork),
    audio: getIpfsUri(t.track.ipfs_hash_lossy_audio),
    duration: t.track.duration,
    position: t.order,
    datePublished: t.track.created_at,
    url: MARKETPLACE_URL + t.track.artist.handle + "/" + t.track.short_url,
  }));

  const type = playlist.type === PLAYLIST ? "MusicPlaylist" : "MusicAlbum";

  let html = {
    "@context": "https://schema.org/",
    "@type": type,
    name: playlist.title,
    alternativeHeadline,
    description: playlist.description,
    image: getIpfsUri(playlist.ipfs_hash_cover_img),
    url,
    numTracks: playlist.tracks.length,
    datePublished: playlist.created_at,
    track: tracks,
  };

  if (type === "MusicAlbum") {
    const artist = {
      byArtist: {
        "@type": "MusicGroup",
        name: playlist.creator.name,
      },
    };
    const albumReleaseType = {
      albumReleaseType: playlist.type === ALBUM ? "AlbumRelease" : "EPRelease",
    };

    html = { ...html, ...artist, ...albumReleaseType };
  }

  return JSON.stringify(html);
};
