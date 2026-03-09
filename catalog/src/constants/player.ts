export const LOAD_FAILED = "LOAD_FAILED";
export const PLAY_FAILED = "PLAY_FAILED";

export const HAVE_ENOUGH_DATA = 4;

export const LOAD_FAILED_ERR = {
  type: LOAD_FAILED,
  message: "Failed to load the requested track ⬇",
};

export const PLAY_FAILED_ERR = {
  type: PLAY_FAILED,
  message: "Failed to play the track 🔇",
};

export const DEFAULT_TRACK = {
  id: null,
  title: null,
  artist: {
    name: null,
    handle: null,
  },
  artwork: null,
  nft_content_hash: null,
  ipfs_hash_lossy_audio: null,
};

export const DEFAULT_MUSIC_PLAYER = {
  track: DEFAULT_TRACK,
  playlist: null,
  i: 0,
  queue: [],
  error: null,
  loading: false,
  muted: false,
  playing: false,
  timeElapsed: 0,
  duration: 0,
  volume: 1.0,
  prevVolume: 1.0,
  repeat: false,
};

export const INIT_HOWL = {
  src: [""],
  html5: true,
  format: ["mp3"],
};
