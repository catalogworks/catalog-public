// Hooks
import { useEffect, useState } from "react";

// Utils
import { getIpfsUri } from "./ipfs";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";
import { Howl } from "@catalogworks/howler";

export const formatTimeSeconds = (songLength: number): string => {
  const dateObj = new Date(songLength * 1000);
  const minutes = dateObj.getUTCMinutes();
  const seconds = dateObj.getSeconds();

  const timeString =
    minutes.toString() + ":" + seconds.toString().padStart(2, "0");
  return timeString;
};

export const formatDurationIso8601 = (duration: number): string => {
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;
  return "PT" + minutes + "M" + seconds + "S";
};

interface IMediaSessionPlayer {
  track: Tracks;
  howl: Howl;
}

export const setMediaMetadata = ({ track, howl }: IMediaSessionPlayer) => {
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist.name,
      album: track.project_title,
      artwork: [
        {
          src: getIpfsUri(track.ipfs_hash_lossy_artwork),
          sizes: "96x96",
          type: "image/png",
        },
        {
          src: getIpfsUri(track.ipfs_hash_lossy_artwork),
          sizes: "128x128",
          type: "image/png",
        },
        {
          src: getIpfsUri(track.ipfs_hash_lossy_artwork),
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: getIpfsUri(track.ipfs_hash_lossy_artwork),
          sizes: "256x256",
          type: "image/png",
        },
        {
          src: getIpfsUri(track.ipfs_hash_lossy_artwork),
          sizes: "384x384",
          type: "image/png",
        },
        {
          src: getIpfsUri(track.ipfs_hash_lossy_artwork),
          sizes: "512x512",
          type: "image/png",
        },
      ],
    });
    howl.on("play", () => {
      navigator.mediaSession.playbackState = "playing";
    });
    howl.on("pause", () => {
      navigator.mediaSession.playbackState = "paused";
    });
  }
};

export const IsSafari = () => {
  const [isSafari, setIsSafari] = useState(false);

  useEffect(() => {
    const safariCheck = /^Mozilla\/.*?AppleWebKit.*?Version\/.*?Safari/i.test(
      navigator.userAgent,
    );
    if (safariCheck) {
      setIsSafari(true);
    }
  }, []);

  return isSafari;
};

export const IsMobileDevice = () => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mobileDevice = !!navigator.userAgent.toLowerCase().match(/mobile/i);
    const isIpad =
      !!navigator.userAgent.match(/Macintosh.*AppleWebKit.*Mobile.*$/i) ||
      !!navigator.userAgent.match(/\(iPad.*\).*Gecko.*Version\/\d+/i);
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (mobileDevice || isIpad || isTouchDevice) {
      setIsMobile(true);
    }
  }, []);
  return isMobile;
};
