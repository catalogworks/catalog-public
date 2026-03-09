import { useEffect, useState } from "react";
import styles from "./Player.module.css";

type ScrubBarProps = {
  duration: number;
  timeElapsed: number;
  updateTimeElapsed: (value: number) => void;
  width: string;
  padding: string;
};

const ScrubBarTrackDetail = ({
  duration,
  timeElapsed,
  updateTimeElapsed,
  width,
  padding,
}: ScrubBarProps) => {
  const [scrubValue, setScrubValue] = useState(0);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [isTouching, setIsTouching] = useState(false);

  useEffect(() => {
    if (!isMouseDown && !isTouching && scrubValue !== timeElapsed) {
      setScrubValue(timeElapsed);
    }
  }, [timeElapsed]); // flicker happens if all dependencies are added

  const seekPosition = (value: number) => {
    updateTimeElapsed(value);
  };

  const getCurrTimeOrScrubSec = (): number => {
    if (
      isMouseDown ||
      isTouching ||
      scrubValue > timeElapsed ||
      scrubValue < timeElapsed
    ) {
      return scrubValue;
    } else {
      return timeElapsed;
    }
  };

  const getCurrTimeInPercent = (): number => {
    if (isMouseDown || isTouching) {
      return (scrubValue / Math.floor(duration)) * 100;
    } else if (scrubValue > timeElapsed || scrubValue < timeElapsed) {
      return (scrubValue / Math.floor(duration)) * 100;
    }
    const songPercent = (timeElapsed / Math.floor(duration)) * 100;
    return songPercent || 0;
  };

  return (
    <article
      id="scrubBarTrackDetail"
      className={styles.scrubBarTrackDetail}
      style={{ width, padding }}
    >
      <input
        id="scrubBarInputTrackDetail"
        className={styles.scrubBarInputTrackDetail}
        type="range"
        step={1}
        min={0}
        max={Math.floor(duration)}
        value={getCurrTimeOrScrubSec()}
        style={{
          cursor: "pointer",
          background: `linear-gradient(
            to right,
            #ffffff 0%,
            #ffffff ${getCurrTimeInPercent()}%,
            #6d6d6d ${getCurrTimeInPercent()}%,
            #6d6d6d 100%
          )`,
        }}
        onChange={(e) => {
          setScrubValue(parseInt(e.target.value));
        }}
        onMouseDown={() => {
          setIsMouseDown(true);
        }}
        onMouseUp={(e) => {
          const target = e.target as HTMLInputElement;
          seekPosition(parseInt(target.value));
          setIsMouseDown(false);
        }}
        onTouchStart={(e) => {
          const target = e.target as HTMLInputElement;
          setIsTouching(true);
          setScrubValue(parseInt(target.value));
        }}
        onTouchMove={(e) => {
          const target = e.target as HTMLInputElement;
          setIsTouching(true);
          setScrubValue(parseInt(target.value));
        }}
        onTouchEnd={(e) => {
          const target = e.target as HTMLInputElement;
          seekPosition(parseInt(target.value));
          setIsTouching(false);
        }}
      />
    </article>
  );
};

export default ScrubBarTrackDetail;
