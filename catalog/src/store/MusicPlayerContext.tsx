import { Howl, Howler } from "@catalogworks/howler";
// Constants
import {
  DEFAULT_MUSIC_PLAYER,
  DEFAULT_TRACK,
  LOAD_FAILED_ERR,
  INIT_HOWL,
} from "@/constants/player";

// Utils
import { getIpfsUri } from "@/utils/ipfs";
import { setMediaMetadata, IsMobileDevice, IsSafari } from "@/utils/player";

// Hooks
import { createContext, useEffect, useRef, useState } from "react";

// Types
import { Playlists, Tracks } from "@/types/__generated__/hasura/types";
import {
  MusicPlayer,
  MusicPlayerContextType,
  ProviderProps,
} from "@/types/store";

const MusicPlayerContextProvider = ({ children }: ProviderProps) => {
  const [player, setPlayer] = useState<MusicPlayer>(DEFAULT_MUSIC_PLAYER);
  const [mutedVolume, setMutedVolume] = useState(1);
  const [howl, setHowl] = useState<Howl | null>(new Howl(INIT_HOWL));
  const [safariInitialPlay, setSafariInitialPlay] = useState<boolean>(false);
  const scrubValueRef = useRef(player.timeElapsed);

  const { i, queue } = player;

  const isMobile = IsMobileDevice();
  const isSafari = IsSafari();

  useEffect(() => {
    if (isSafari) {
      setSafariInitialPlay(true);
    }
  }, [isSafari]);

  useEffect(() => {
    getNewTrackAndUpdatePlayer(i, queue);
  }, [i, queue]);

  // *** Exported context functions ***

  const updatePlayerWithTrack = (track: Tracks) => {
    loadAudio(track);
    setMediaMetadata({
      track,
      howl,
    });
    setPlayer({
      ...player,
      track,
      duration: Math.ceil(track.duration * 10) / 10,
      timeElapsed: 0,
    });
  };

  const nextButtonClick = () => {
    // If they're at the end of the queue
    if (!queue.length || i === queue.length - 1) {
      return resetPlayer();
    }
    const newIndex = incrementIndex(i);
    if (newIndex === i) return resetPlayer();
    // TODO - handle spaces ending
    setPlayer({ ...player, i: newIndex, timeElapsed: 0 });
    scrubValueRef.current = 0;
  };

  const prevButtonClick = () => {
    const { timeElapsed } = player;

    // If they're at the beginning of the queue
    if (timeElapsed > 3 || !i) return updateTimeElapsed(0);
    const newIndex = decrementIndex(i);

    setPlayer({ ...player, i: newIndex });
    scrubValueRef.current = 0;
  };

  const resetPlayer = () => {
    howl.pause();

    setPlayer({
      ...player,
      track: DEFAULT_TRACK,
      playlist: null,
      timeElapsed: 0,
      duration: 0,
      playing: false,
      i: 0,
      repeat: false,
    });
    scrubValueRef.current = 0;
  };

  const updateQueue = (
    index: number,
    newQueue: Tracks[] = player.queue,
    playlist: Playlists = null,
  ) => {
    if (safariInitialPlay) {
      getNewTrackAndUpdatePlayer(index, newQueue);
      setSafariInitialPlay(false);
    }
    setPlayer({ ...player, queue: newQueue, i: index, playlist });
    scrubValueRef.current = 0;
  };

  const incrementIndex = (index: number) => {
    return Math.min(index + 1, player.queue.length - 1);
  };

  const togglePlaying = () => {
    if (player.loading) return;
    if (howl.playing()) {
      howl.pause();
    } else {
      // check if howl has many sounds meaning track has been looped
      if (howl._sounds.length > 0) {
        howl.play(howl._sounds[0]._id);
      } else {
        howl.play();
      }
    }
  };

  const toggleMute = () => {
    const muted = Howler._muted;
    Howler.mute(!muted);

    // Save current volume as previous volume when muting and set volume to 0
    if (!muted) {
      setMutedVolume(player.volume);
      setPlayer((prevState) => ({
        ...prevState,
        volume: 0,
      }));
      Howler.volume(0);
    }

    // When unmuting, set the volume to the previous volume
    if (muted) {
      Howler.volume(mutedVolume); // Restore the volume when unmuting
      setPlayer((prevState) => ({
        ...prevState,
        volume: mutedVolume,
      }));
    }

    setPlayer({
      ...player,
      muted: Howler._muted,
      volume: Howler._volume,
    });
  };
  const updateTimeElapsed = (timeElapsed: number) => {
    const time = Math.round(timeElapsed);
    howl.seek(time);
    setPlayer({ ...player, timeElapsed });
  };

  const updateVolume = (volume: number) => {
    // If the player is muted and the volume is changed, unmute the player.
    if (player.muted) {
      Howler.mute(false);
    }

    if (volume == 0) {
      setMutedVolume(0.8);
      Howler.mute(true);
    } else {
      setMutedVolume(volume);
    }

    Howler.volume(volume);
    const masterVolume = Howler._volume;

    // Save the current volume as the previous volume.
    const prevVolume = masterVolume;

    setPlayer({
      ...player,
      volume: masterVolume,
      prevVolume,
      muted: Howler._muted,
    });
  };
  // *** Local helper functions ***

  const decrementIndex = (index: number) => {
    return Math.max(0, index - 1);
  };

  const loadAudio = (track: Tracks) => {
    const ipfsHash = track.ipfs_hash_lossy_audio;
    const url = getIpfsUri(ipfsHash);
    const previousLoopState = howl.loop();
    howl.unload();
    const newHowl = new Howl({
      src: url,
      format: ["mp3"],
      html5: true,
      loop: previousLoopState,
    });
    setHowl(newHowl);
  };

  const getNewTrackAndUpdatePlayer = (index: number, newQueue: Tracks[]) => {
    const newTrack = newQueue[index];
    if (newTrack) updatePlayerWithTrack(newTrack);
  };

  const toggleRepeat = () => {
    const isRepeatActive = !player.repeat;
    howl.loop(isRepeatActive);
    setPlayer({ ...player, repeat: isRepeatActive });
  };

  const handleEndingTrack = () => {
    if (howl.loop()) {
      // check if howl has many sounds meaning track has been looped
      if (howl._sounds.length > 0) {
        howl.play(howl._sounds[0]._id);
      } else {
        howl.play();
      }
    } else {
      nextButtonClick();
    }
  };

  const onTimeUpdate = (currentHowl: Howl) => {
    const time = currentHowl.seek();
    const seconds = Math.round(time);
    const secondsElapsed = player.timeElapsed;

    if (seconds !== secondsElapsed) {
      scrubValueRef.current = seconds;
      setPlayer((prevPlayer) => ({ ...prevPlayer, timeElapsed: seconds }));
    }
  };

  useEffect(() => {
    if (!player.playing) return;
    const intervalId = setInterval(() => onTimeUpdate(howl), 1000);
    return () => clearInterval(intervalId);
  }, [howl, player.playing]);

  /// EVENT LISTENERS

  useEffect(() => {
    if (!howl) return;
    if (howl.state() === "loading") {
      setPlayer({
        ...player,
        loading: true,
      });
    }
    howl.on("load", () => {
      howl.play();
      setPlayer({
        ...player,
        loading: false,
      });
    });
    howl.on("play", () => {
      setPlayer({
        ...player,
        playing: true,
        volume: Howler._volume,
        muted: Howler._muted,
        repeat: howl.loop(),
        timeElapsed: howl.seek(),
        loading: false,
      });
    });
    howl.on("pause", () => {
      setPlayer({
        ...player,
        playing: false,
        repeat: howl.loop(),
        timeElapsed: howl.seek(),
        muted: Howler._muted,
        volume: Howler._volume,
        loading: false,
      });
    });
    howl.on("end", () => {
      handleEndingTrack();
    });
    howl.on("loaderror", () => {
      console.warn("audio stalled 😪⏳"); // todo - reload?
      setPlayer({ ...player, loading: true });
    });
    howl.on("playerror", (err: unknown) => {
      console.error("Something went wrong with the audio 🤷‍♀️", { err });
      setPlayer({ ...player, error: LOAD_FAILED_ERR });
    });
  }, [howl, Howler]);

  return (
    <MusicPlayerContext.Provider
      value={{
        player,
        setPlayer,
        toggleMute,
        togglePlaying,
        updateVolume,
        updateTimeElapsed,
        updatePlayerWithTrack,
        updateQueue,
        nextButtonClick,
        prevButtonClick,
        toggleRepeat,
        isMobile,
        isSafari,
        scrubValueRef,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const MusicPlayerContext = createContext<MusicPlayerContextType>(
  {} as MusicPlayerContextType,
);
export default MusicPlayerContextProvider;
