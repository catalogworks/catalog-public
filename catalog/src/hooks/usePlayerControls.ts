import { useCallback, useContext, useEffect } from "react";
import { MusicPlayerContext } from "store";

const usePlayerControls = () => {
  const {
    player,
    nextButtonClick,
    prevButtonClick,
    toggleMute,
    togglePlaying,
    updateTimeElapsed,
    updateVolume,
  } = useContext(MusicPlayerContext);
  const { duration, timeElapsed, track, volume } = player;

  const handleMusicControls = useCallback(
    (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return;
      }
      switch (e.code) {
        case "Space":
          e.preventDefault();
          track.id && togglePlaying();
          break;
        case "ArrowLeft":
          if (e.shiftKey) {
            prevButtonClick();
          } else {
            const canScrubBackwards = timeElapsed - 5 > 0;
            canScrubBackwards
              ? updateTimeElapsed(timeElapsed - 5)
              : updateTimeElapsed(0);
          }
          break;
        case "ArrowRight":
          if (e.shiftKey) {
            nextButtonClick();
          } else {
            const canScrubForwards = timeElapsed + 5 < duration;
            canScrubForwards
              ? updateTimeElapsed(timeElapsed + 5)
              : updateTimeElapsed(duration);
          }
          break;
        default:
          if (e.shiftKey) {
            switch (e.code) {
              case "ArrowUp":
                volume < 0.9 ? updateVolume(volume + 0.1) : updateVolume(1);
                break;
              case "ArrowDown":
                volume > 0.1 ? updateVolume(volume - 0.1) : updateVolume(0);
                break;
              default:
                break;
            }
          } else if (
            ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].includes(e.key)
          ) {
            const newTime = duration * Number(e.key) * 0.1;
            updateTimeElapsed(newTime);
          } else if (e.key === "m") {
            toggleMute();
            break;
          }
          break;
      }
    },
    [
      toggleMute,
      togglePlaying,
      track,
      volume,
      updateVolume,
      timeElapsed,
      updateTimeElapsed,
      duration,
      prevButtonClick,
      nextButtonClick,
    ],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleMusicControls);
    return () => {
      document.removeEventListener("keydown", handleMusicControls);
    };
  }, [handleMusicControls]);

  return handleMusicControls;
};

export default usePlayerControls;
