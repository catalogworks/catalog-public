import { Image } from "theme-ui";
import styles from "./Flicker.module.css";

const FlickeringDot = ({ color }: { color: string }) => {
  return (
    <Image
      src={`/assets/other/${color}Dot.svg`}
      alt={`Flickering ${color} dot`}
      className={styles.flicker}
      sx={{
        mt: "2px",
        mr: 2,
        width: 7,
        height: 7,
      }}
    />
  );
};

export default FlickeringDot;
