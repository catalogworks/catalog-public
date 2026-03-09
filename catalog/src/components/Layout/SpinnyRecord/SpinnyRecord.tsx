// Components
import {
  StyledFeature,
  StyledDisc,
  StyledCoverArt,
  StyledInfo,
  StyledRecordGrooves,
  StyledTitle,
  StyledArtist,
  StyledDuration,
} from "./styles";
import PlayPause from "./PlayPause";
import SwitchTransition from "@/components/transitions/SwitchTransition";

// Utils
import { getIpfsUri } from "@/utils/ipfs";
import { formatTimeSeconds } from "@/utils/player";

// Hooks
import { useMemo, useState } from "react";

const SpinnyRecord = ({
  track,
  playing,
  trackLoading,
  timeElapsed,
  handlePlayPauseToggle,
}) => {
  const [hoveringDisc, setHoveringDisc] = useState(false);

  const {
    ipfs_hash_lossy_artwork,
    duration,
    title,
    short_url,
    artist: { name: artistName, handle: artistHandle },
  } = track;

  const fontSize = useMemo(
    () => (track.title.length < 30 ? [6, 6, 7] : [4, 5, 6]),
    [track],
  );
  const maxWidth = useMemo(
    () => (track.title.length < 30 ? 1300 : 1000),
    [track],
  );

  return (
    <StyledFeature maxWidth={maxWidth}>
      <SwitchTransition tKey={track?.id} translateY={30}>
        <StyledDisc
          onClick={handlePlayPauseToggle}
          onMouseEnter={() => setHoveringDisc(true)}
          onMouseLeave={() => setHoveringDisc(false)}
        >
          <StyledCoverArt
            src={getIpfsUri(ipfs_hash_lossy_artwork)}
            title={title}
            artistName={artistName}
            spinning={playing && !trackLoading}
          />

          <StyledRecordGrooves />

          <PlayPause
            playing={playing}
            loading={trackLoading}
            hovering={hoveringDisc}
          />
        </StyledDisc>
      </SwitchTransition>

      <SwitchTransition tKey={track?.id} translateY={-30}>
        <StyledInfo>
          <StyledTitle
            title={title}
            href={"/" + artistHandle + "/" + short_url}
            fontSize={fontSize}
          />
          <StyledArtist name={artistName} href={"/" + artistHandle} />
          <StyledDuration
            timeElapsed={formatTimeSeconds(timeElapsed)}
            duration={formatTimeSeconds(duration)}
          />
        </StyledInfo>
      </SwitchTransition>
    </StyledFeature>
  );
};

export default SpinnyRecord;
