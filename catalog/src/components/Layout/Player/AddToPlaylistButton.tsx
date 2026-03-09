import { Image } from "theme-ui";
import { IconButton } from "@theme-ui/components";

const AddToPlaylistButton = ({ onClick }) => {
  return (
    <IconButton
      onClick={onClick}
      sx={{
        width: 38,
        height: 38,
        zIndex: 50,
        flexShrink: 0,
        cursor: "pointer",
        userSelect: "none",
        borderRadius: "sm",
        "&:hover": {
          bg: "iconButtonHoverBg",
        },
        "&:active": {
          transform: "scale(.925)",
        },
      }}
    >
      <Image
        draggable="false"
        src="/assets/icons/misc/add-to-space.svg"
        width={24}
        height={24}
        alt="Add to playlist button"
      />
    </IconButton>
  );
};

export default AddToPlaylistButton;
