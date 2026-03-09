// Hooks
import { useContext, useMemo } from "react";

// Context
import { MusicPlayerContext } from "@/store";

// Types
import { MusicPlayerContextType } from "@/types/store";
import { Playlists, Tracks } from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

const useMusicPlayer = (
  track: RecursivePartial<Tracks>,
  queue: RecursivePartial<Tracks>[],
  playlist: Playlists = null,
) => {
  const { player, togglePlaying, updateQueue, updateTimeElapsed } =
    useContext<MusicPlayerContextType>(MusicPlayerContext);

  const {
    playing: playerIsPlaying,
    loading,
    track: playerTrack,
    timeElapsed,
    playlist: playerPlaylist,
  } = player;

  const thisTrackIsQueued = useMemo<boolean>(
    () => playerTrack?.id === track?.id,
    [playerTrack, track],
  );
  const thisPlaylistIsQueued = useMemo<boolean>(
    () => playlist && playerPlaylist?.id === playlist?.id,
    [playerPlaylist, playlist],
  );
  const playing = useMemo<boolean>(
    () => playerIsPlaying && (thisTrackIsQueued || thisPlaylistIsQueued),
    [playerIsPlaying, thisTrackIsQueued, thisPlaylistIsQueued],
  );
  const itemLoading = useMemo<boolean>(
    () =>
      loading &&
      ((thisTrackIsQueued && !thisPlaylistIsQueued && !playlist) ||
        thisPlaylistIsQueued),
    [loading, thisTrackIsQueued, thisPlaylistIsQueued],
  );

  const handlePlayPauseToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    // if this is the currently playing song, toggle playing
    if (
      (thisTrackIsQueued && !playlist) ||
      (thisPlaylistIsQueued && !track) ||
      (thisTrackIsQueued && track && playlist)
    ) {
      togglePlaying();
    } else {
      // they clicked on a new song}
      // @ts-ignore
      updateQueue(queue.indexOf(track), queue, playlist);
    }
    e.stopPropagation();
  };

  return {
    playing,
    timeElapsed,
    trackLoading: itemLoading,
    playerTrack,
    isThisTrack: thisTrackIsQueued,
    thisPlaylistIsQueued,
    handlePlayPauseToggle,
    togglePlaying,
    updateQueue,
    updateTimeElapsed,
  };
};

export default useMusicPlayer;
