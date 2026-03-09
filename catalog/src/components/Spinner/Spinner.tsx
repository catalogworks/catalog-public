import { Image } from "theme-ui";
import s from "./Spinner.module.css";

const Spinner = ({ size = 32, styles = null, dark = false }) => (
  <Image
    alt="loading spinner"
    src={
      dark
        ? "/assets/icons/music/spinner-dark.svg"
        : "/assets/icons/music/loading-record.svg"
    }
    draggable="false"
    width={size}
    height={size}
    className={s.rotating}
    sx={{ userSelect: "none", ...styles }}
  />
);

export default Spinner;
