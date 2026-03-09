import { Image, IconButton } from "theme-ui";
import { ZI_CLOSE_BUTTON } from "@/constants/zIndex";

const CloseButton = ({ onClick, large = false, styles = null }) => (
  <IconButton
    onClick={onClick}
    sx={{
      zIndex: ZI_CLOSE_BUTTON,
      webkitTransition: "-webkit-transform .8s ease-in-out",
      transition: `transform 6s ease-in`,
      opacity: 0.5,
      "&:hover": {
        opacity: 1,
        transform: "rotate(3600deg)",
        transition: "transform 30s ease-in",
        willChange: "transform",
      },
      ...styles,
    }}
  >
    <Image
      alt="Close button"
      width={120}
      height={120}
      src={`/assets/icons/misc/${large ? "close-big.svg" : "close.svg"}`}
    />
  </IconButton>
);

export default CloseButton;
