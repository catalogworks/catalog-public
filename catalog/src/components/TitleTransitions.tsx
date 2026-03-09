import { Text } from "theme-ui";
import SwitchTransition from "@/components/transitions/SwitchTransition";

// Hooks
import { useState } from "react";
import { useInterval } from "@/hooks/useInterval";

export const TitleTransition = ({ titles, interval }) => {
  const [index, setIndex] = useState(0);

  useInterval(() => {
    if (index === titles.length - 1) {
      setIndex(0);
    } else {
      setIndex((idx) => idx + 1);
    }
  }, interval);

  return (
    <SwitchTransition tKey={index} translateY={10} speed={700}>
      <Text as="div" sx={{ mt: 4 }}>
        {titles[index]}
      </Text>
    </SwitchTransition>
  );
};
