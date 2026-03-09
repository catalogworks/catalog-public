import { Tracks } from "@/types/__generated__/hasura/types";
import mixpanel from "mixpanel-browser";
import { useEffect, useState } from "react";

const usePlayerTracking = ({ playing, track }) => {
  const [trackPlaying, setTrackPlaying] = useState<Tracks>(null);
  //Play tracker
  const firstPlay = playing && !trackPlaying;
  const continuousPlaying =
    playing && trackPlaying && trackPlaying.id !== track.id;
  const trackPaused = !playing && trackPlaying;

  const startTimeEventTracker = () => {
    mixpanel.time_event("Track Played");
  };

  const handleTrackEvent = () => {
    mixpanel.track("Track Played", {
      track: trackPlaying.title,
      artist: trackPlaying.artist.handle,
    });
  };

  const handleFirstPlay = () => {
    startTimeEventTracker();
    setTrackPlaying(track);
  };

  const handleContinuousPlaying = () => {
    handleTrackEvent();
    setTrackPlaying(track);
    startTimeEventTracker();
  };

  useEffect(() => {
    if (firstPlay) {
      handleFirstPlay();
    } else if (continuousPlaying) {
      handleContinuousPlaying();
    } else if (trackPaused) {
      handleTrackEvent();
      setTrackPlaying(null);
    }
  }, [track, playing]);
};

export default usePlayerTracking;
