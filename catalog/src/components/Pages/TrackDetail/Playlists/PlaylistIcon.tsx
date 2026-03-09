import { Flex } from "theme-ui";
import Image from "next/image";
import { getIpfsUri } from "@/utils/ipfs";
import { PlaylistTooltip } from "@/components/Tooltips/tooltips";

type AvatarProps = {
  size?: number;
  playlistId?: string;
  playlistTitle?: string;
  playlistType?: string;
  src?: string;
  trackCount?: number;
  userName?: string;
  useTooltip?: boolean;
};

const PlaylistIcon = ({
  size,
  playlistId,
  playlistTitle,
  playlistType,
  src,
  trackCount,
  userName,
  useTooltip = false,
}: AvatarProps) => {
  const spaceImage = (imgSize: number) => (
    <Image
      alt={"playlist icon cover art"}
      src={getIpfsUri(src.replace("ipfs://", ""))}
      width={imgSize}
      height={imgSize}
      quality={30}
      priority={true}
      draggable="false"
      loading="eager"
      sx={{
        minWidth: imgSize,
        minHeight: imgSize,
        maxWidth: imgSize,
        maxHeight: imgSize,
        userSelect: "none",
      }}
    />
  );

  return (
    <>
      <Flex
        data-tooltip-id={useTooltip && `${playlistId}-tooltip`}
        sx={{
          flexShrink: 0,
          border: "1px solid",
          borderColor: "border1",
        }}
      >
        {spaceImage(size)}
        {useTooltip && (
          <PlaylistTooltip
            playlistId={`${playlistId}-tooltip`}
            playlistTitle={playlistTitle}
            playlistType={playlistType}
            trackCount={trackCount}
            userName={userName}
          >
            {spaceImage(70)}
          </PlaylistTooltip>
        )}
      </Flex>
    </>
  );
};

export default PlaylistIcon;
