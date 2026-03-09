// Components
import { Image, IconButton } from "theme-ui";

// Types
type StyledCloseButtonProps = {
  onClick: () => void;
  zIndex?: number;
};

const StyledCloseButton = ({ onClick, zIndex = 1 }: StyledCloseButtonProps) => (
  <IconButton
    onClick={onClick}
    sx={{
      mr: -2,
      zIndex: zIndex,
      webkitTransition: "-webkit-transform .8s ease-in-out",
      transition: `transform 6s ease-in`,
      opacity: 0.75,
      "&:hover": {
        opacity: 1,
        transform: [null, "rotate(3600deg)"],
        transition: "transform 30s ease-in",
        willChange: "transform",
      },
    }}
  >
    <Image
      width={64}
      height={64}
      src="/assets/icons/misc/close.svg"
      alt="Close"
    />
  </IconButton>
);

export default StyledCloseButton;
