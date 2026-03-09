// Components
import { Image } from "theme-ui";
import { IconButton } from "@theme-ui/components";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";

type AddToPlaylistButtonProps = {
  onClick: () => (track: Tracks) => void;
};

const AddToPlaylistButton = ({ onClick }: AddToPlaylistButtonProps) => (
  <IconButton
    onClick={onClick}
    sx={{
      width: 38,
      height: 38,
      zIndex: 50,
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

export default AddToPlaylistButton;
