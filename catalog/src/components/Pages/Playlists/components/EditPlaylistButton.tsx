import NextLink from "next/link";
import { Button, Link } from "theme-ui";

interface EditPlaylistButtonProps {
  playlistId: string;
}
const EditPlaylistButton = ({ playlistId }: EditPlaylistButtonProps) => {
  return (
    <NextLink href={`/playlists/edit/${playlistId}`} passHref legacyBehavior>
      <Link>
        <Button
          variant="purpleSecondarySmall"
          sx={{
            position: "fixed",
            zIndex: 100,
            top: "61px",
            right: "10px",
            px: 4,
          }}
        >
          Edit playlist
        </Button>
      </Link>
    </NextLink>
  );
};

export default EditPlaylistButton;
