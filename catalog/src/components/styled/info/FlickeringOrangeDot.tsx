import { Image } from "theme-ui";
import styles from "./Flicker.module.css";

const FlickeringOrangeDot = () => (
  <Image
    src="/assets/other/orangeDot.svg"
    alt="Flickering orange dot"
    className={styles.flicker}
    sx={{
      mt: "2px",
      mr: 2,
      width: 7,
      height: 7,
    }}
  />
);

export default FlickeringOrangeDot;
