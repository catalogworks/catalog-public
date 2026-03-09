// Components
import { Grid } from "theme-ui";
import ShortcutItem from "./ShortcutItem";

// Constants
import { ACTIONS } from "@/constants/modals";

// Hooks
import { useEffect } from "react";

// Types
import { ModalDispatch } from "@/types/misc";

type KeyboardShortcutsModalProps = {
  dispatch?: ModalDispatch;
};

const KeyboardShortcutsModal = ({ dispatch }: KeyboardShortcutsModalProps) => {
  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Music controls" },
    });
  }, []);

  return (
    <Grid gap={5}>
      <ShortcutItem
        img="/assets/icons/keyboard/ks1.svg"
        alt="left/right or 0-9"
        shortcut="Scrub audio"
      />
      <ShortcutItem
        img="/assets/icons/keyboard/ks3.svg"
        alt="shift + left/right"
        shortcut="Skip back/forward"
      />
      <ShortcutItem
        img="/assets/icons/keyboard/ks2.svg"
        alt="shift + up/down"
        shortcut="Volume up/down"
      />
      <ShortcutItem
        img="/assets/icons/keyboard/ks4.svg"
        alt="spacebar"
        shortcut="Play/pause"
      />
      <ShortcutItem
        img="/assets/icons/keyboard/ks5.svg"
        alt="m"
        shortcut="Mute"
      />
    </Grid>
  );
};

export default KeyboardShortcutsModal;
