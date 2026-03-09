// Components
import { Flex, Slider } from "theme-ui";

// Hooks
import React, { useEffect, useRef, useState } from "react";

// Styles
import styles from "./Player.module.css";

type ScrubBarProps = {
  duration: number;
  timeElapsed: number;
  updateTimeElapsed: (value: number) => void;
  hoveringPlayer: boolean;
  isMobile: boolean;
  setScrubTimePreview: (value: string) => void;
  isScrubbing: boolean;
  setIsScrubbing: (value: boolean) => void;
  scrubValueRef: React.MutableRefObject<number>;
};

const ScrubBar = ({
  duration,
  timeElapsed,
  updateTimeElapsed,
  hoveringPlayer,
  isMobile,
  setScrubTimePreview,
  isScrubbing,
  setIsScrubbing,
  scrubValueRef,
}: ScrubBarProps) => {
  const [, setScrubValue] = useState(0);
  const [mousePosition, setMousePosition] = useState(0);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [isHoveringScrubBar, setIsHoveringScrubBar] = useState(false);
  const [isGrabbingCustomThumb, setIsGrabbingCustomThumb] = useState(false);

  const sliderRef = useRef<HTMLInputElement>(null);
  const scrubValueWhileScrubbingRef = useRef<number>(0);

  const getCurrTimeInPercent = () => {
    if (timeElapsed === 0) return 0;
    const currTime =
      isScrubbing || isTouching || isMouseDown
        ? scrubValueWhileScrubbingRef.current
        : scrubValueRef.current;
    let currTimeInPercent = (currTime / duration) * 100;
    currTimeInPercent = Math.max(0, Math.min(currTimeInPercent, 100));
    return parseFloat(currTimeInPercent.toFixed(2));
  };

  const gradient = () => {
    return `linear-gradient(
      to right,
      #ffffff 0%,
      #ffffff ${getCurrTimeInPercent()}%,
      #333333 ${getCurrTimeInPercent()}%,
      #333333 100%
    )`;
  };

  const getMousePositionInPercent = (): number => {
    const rect =
      sliderRef.current &&
      (sliderRef.current.getBoundingClientRect() as DOMRect);
    return (mousePosition / rect?.width) * 100;
  };
  const getTimeRelativeToScrubBar = (percent: number): number => {
    const time = (percent / 100) * duration;
    return time;
  };

  const getNewScrubValue = (e): number => {
    const slider = sliderRef.current;
    const rect = slider.getBoundingClientRect();
    const width = rect.width;
    const x = e.clientX - rect.left;
    let percent = (x / width) * 100;
    percent = parseFloat(percent.toFixed(2));
    const val = getTimeRelativeToScrubBar(percent);
    return val;
  };

  const handleClick = (e: React.MouseEvent) => {
    const newScrubValue = getNewScrubValue(e);
    updateTimeElapsed(newScrubValue);
    scrubValueRef.current = newScrubValue;
    scrubValueWhileScrubbingRef.current = newScrubValue;
    setMousePosition(
      e.clientX - sliderRef.current.getBoundingClientRect().left,
    );
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      if (isMouseDown) {
        setIsScrubbing(true);
        const newScrubValue = getNewScrubValue(e);
        scrubValueRef.current = newScrubValue;
        scrubValueWhileScrubbingRef.current = newScrubValue;
        setScrubTimePreview(newScrubValue.toString());
      }
    };

    const handleMouseUp = () => {
      updateTimeElapsed(scrubValueWhileScrubbingRef.current);
      setIsScrubbing(false);
      setIsMouseDown(false);
      setIsGrabbingCustomThumb(false);

      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    if (isMouseDown) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isMouseDown]);

  useEffect(() => {
    const handleTouchMove = () => {
      if (isTouching) {
        setIsScrubbing(true);
        const value = parseInt(sliderRef.current?.value);
        scrubValueRef.current = value;
        scrubValueWhileScrubbingRef.current = value;
      }
    };

    const handleTouchEnd = () => {
      const value = parseInt(sliderRef.current?.value);
      scrubValueRef.current = value;
      scrubValueWhileScrubbingRef.current = value;
      setScrubValue(value);
      updateTimeElapsed(value);
      setIsTouching(false);
      setIsScrubbing(false);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };

    if (isTouching) {
      document.addEventListener("touchmove", handleTouchMove);
      document.addEventListener("touchend", handleTouchEnd);
    }

    return () => {
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isTouching]);

  return (
    <Flex
      sx={{
        pt: !isMobile ? "25px" : "10px",
        pb: isMobile && "6px",
        width: "100%",
        height: 1,
        justifyContent: "center",
        alignItems: "center",
        transform: isMobile && "translateY(6px)",
        position: "absolute",
        zIndex: 9999,
        bottom: 50,
        cursor: isScrubbing ? "grabbing" : "pointer",
      }}
      onMouseDown={(e) => {
        if (isMobile) return;
        setIsMouseDown(true);
        const newScrubValue = getNewScrubValue(e);
        scrubValueRef.current = newScrubValue;
        scrubValueWhileScrubbingRef.current = newScrubValue;
        setIsGrabbingCustomThumb(true);
      }}
      onMouseMove={(e) => {
        e.preventDefault();
        if (isMouseDown || isMobile) return;
        setMousePosition(e.clientX);
      }}
      onClick={(e) => {
        handleClick(e);
      }}
      onMouseEnter={() => {
        setIsHoveringScrubBar(true);
      }}
      onMouseLeave={() => {
        setIsHoveringScrubBar(false);
      }}
      onTouchStart={() => {
        setIsTouching(true);
      }}
    >
      <Slider
        ref={sliderRef}
        className={
          !isMobile
            ? `${styles.slider} ${styles["slider-thumb"]} scrubBar `
            : `${styles.mobileSlider}`
        }
        type="range"
        step={0.001}
        min={0}
        max={Math.floor(duration)}
        value={
          isScrubbing
            ? scrubValueWhileScrubbingRef.current
            : scrubValueRef.current
        }
        sx={{
          height: "2px",
          background: gradient,
          pointerEvents: !isMobile ? "none" : "auto",
        }}
        onChange={(e) => {
          if (isScrubbing) {
            const value = parseInt(e.target.value);
            scrubValueRef.current = value;
            scrubValueWhileScrubbingRef.current = value;
            setScrubValue(value);
          }
        }}
      />
      {/* CUSTOM THUMBS */}
      <div
        className={
          !isMobile && (isGrabbingCustomThumb || isScrubbing || hoveringPlayer)
            ? styles.customThumb
            : ""
        }
        style={{
          cursor: isScrubbing || isGrabbingCustomThumb ? "grabbing" : "grab",
          transform: isScrubbing
            ? "translateY(-100%) translateX(-50%) scale(1.15)"
            : "",
          transition:
            isScrubbing || isGrabbingCustomThumb
              ? "transform 0.1s ease-in-out"
              : "",
          left: `${getCurrTimeInPercent()}%`,
        }}
      />
      <div
        className={
          isHoveringScrubBar &&
          !isMobile &&
          !isScrubbing &&
          !isGrabbingCustomThumb
            ? styles.customGhostThumb
            : ""
        }
        style={{ left: `${getMousePositionInPercent()}%` }}
      />
    </Flex>
  );
};

export default ScrubBar;
