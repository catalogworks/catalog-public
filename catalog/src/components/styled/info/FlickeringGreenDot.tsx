import { Image } from "theme-ui";
import styles from "./Flicker.module.css";

const FlickeringGreenDot = () => (
  <Image
    src="/assets/other/greenDot.svg"
    alt="Flickering green dot"
    className={styles.flicker}
    sx={{
      mt: "2px",
      mr: 2,
      width: 7,
      height: 7,
    }}
  />
);

export default FlickeringGreenDot;
