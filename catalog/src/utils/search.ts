import mixpanel from "mixpanel-browser";

// Types
import {
  SearchArtist,
  SearchPlaylist,
  SearchRecord,
  SearchUser,
} from "@/types/search";

export const trackSearchResultInMixpanel = (
  href: string,
  resultType: string,
) => {
  mixpanel.track("Search Result Clicked", {
    "Result Type": resultType,
    url:
      process.env.NODE_ENV === "development"
        ? `http://localhost:3000${href}`
        : `https://beta.catalog.works${href}`,
  });
};

export const findCurrentSearchResult = (
  records: SearchRecord[],
  artists: SearchArtist[],
  playlists: SearchPlaylist[],
  users: SearchUser[],
  currentIndex: number,
) => {
  const recordsEndIndex = records.length - 1;
  const artistsStartIndex = records.length;
  const artistsEndIndex = artistsStartIndex + artists.length - 1;
  const playlistsStartIndex = artistsEndIndex + 1;
  const playlistsEndIndex = playlistsStartIndex + playlists.length - 1;
  const usersStartIndex = playlistsEndIndex + 1;
  const usersEndIndex = usersStartIndex + users.length - 1;

  let currentCategory: string | null = null;
  let itemIndexWithinCategory: number;

  switch (true) {
    case currentIndex >= 0 && currentIndex <= recordsEndIndex:
      currentCategory = "records";
      itemIndexWithinCategory = currentIndex;
      break;
    case currentIndex >= artistsStartIndex && currentIndex <= artistsEndIndex:
      currentCategory = "artists";
      itemIndexWithinCategory = currentIndex - artistsStartIndex;
      break;
    case currentIndex >= playlistsStartIndex &&
      currentIndex <= playlistsEndIndex:
      currentCategory = "playlists";
      itemIndexWithinCategory = currentIndex - playlistsStartIndex;
      break;
    case currentIndex >= usersStartIndex && currentIndex <= usersEndIndex:
      currentCategory = "users";
      itemIndexWithinCategory = currentIndex - usersStartIndex;
      break;
    default:
      itemIndexWithinCategory = -1;
  }

  return { currentCategory, itemIndexWithinCategory };
};
