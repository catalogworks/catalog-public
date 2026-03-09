// Components
import { Box } from "theme-ui";

// Hooks
import React, { useEffect } from "react";
import { useDrag } from "@use-gesture/react";
import { animated, useSpring, config, easings } from "@react-spring/web";

type DrawerProps = {
  children: React.ReactNode;
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  authenticated: boolean;
};

const AnimatedBox = animated(Box);

export const Drawer = ({
  children,
  expanded,
  setExpanded,
  authenticated,
}: DrawerProps) => {
  const height = authenticated ? 572 : 380;
  const [{ y }, api] = useSpring(() => ({ y: height }));

  const open = () => {
    api.start({
      y: 0,
      immediate: false,
      config: (key) =>
        key === "y"
          ? { duration: 200, easing: easings.easeInSine }
          : config.default,
    });
  };
  const close = () => {
    api.start({
      y: height,
      immediate: false,
      config: (key) =>
        key === "y"
          ? { duration: 200, easing: easings.easeOutSine }
          : config.default,
    });
    setTimeout(() => setExpanded(false), 300);
  };

  const bind = useDrag(
    ({ last, velocity: [, vy], direction: [, dy], offset: [, oy], cancel }) => {
      if (oy < -10) {
        cancel();
      }

      // when the user releases the sheet, we check whether it passed
      // the threshold for it to close, or if we reset it to its open positino
      if (last) {
        oy > height * 0.2 || (vy > 0.5 && dy > 0) ? close() : open();
      }
      // when the user keeps dragging, we just move the sheet according to
      // the cursor position
      else {
        api.start({ y: oy, immediate: true });
      }
    },
    {
      from: () => [0, y.get()],
      filterTaps: true,
      bounds: { top: 0 },
      rubberband: false,
    },
  );

  useEffect(() => {
    if (expanded) {
      open();
    } else {
      close();
    }
  }, [expanded]);

  return (
    open && (
      <>
        <Box
          sx={{
            height: "100dvh",
            width: "100dvw",
            position: "fixed",
            top: 0,
            left: 0,
            backdropFilter: open ? "blur(2px)" : "none",
          }}
          onClick={() => setExpanded(false)}
        />
        <AnimatedBox
          {...bind()}
          sx={{
            variant: "boxes.dropdown",
            position: "fixed",
            display: "flex",
            width: "100dvw",
            bottom: 0,
            left: 0,
            height: "100dvh",
            border: "1px solid",
            borderRadius: "16px 16px 0px 0px",
            pb: 5,
            touchAction: "none",
          }}
          style={{ bottom: `calc(-100dvh + ${height - 100}px)`, y }}
        >
          {children}
        </AnimatedBox>
      </>
    )
  );
};
