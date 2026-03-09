// Components
import SpinnyRecord from "@/components/Layout/SpinnyRecord";

// Hooks
import { MouseEvent } from "react";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";

type FeatureProps = {
  track: Tracks;
  playing: boolean;
  trackLoading: boolean;
  timeElapsed: number;
  handlePlayPauseToggle: (e: MouseEvent<HTMLButtonElement>) => void;
};

const Feature = ({
  track,
  playing,
  trackLoading,
  timeElapsed,
  handlePlayPauseToggle,
}: FeatureProps) => {
  return (
    <SpinnyRecord
      track={track}
      playing={playing}
      trackLoading={trackLoading}
      timeElapsed={timeElapsed}
      handlePlayPauseToggle={handlePlayPauseToggle}
    />
  );
};

export default Feature;
