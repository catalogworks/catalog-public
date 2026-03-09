// Components
import { Box } from "theme-ui";
import { TrackInfoContainer, TrackInfoSection } from "./styles";
import ViewMoreTextArea from "@/components/Layout/ViewMoreTextArea";
import Bookmarks from "../Bookmarks";
import Playlists from "../Playlists";
import TokenInfo from "./TokenInfo";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";

const Notes = ({ description }) => {
  return description ? (
    <TrackInfoSection headerText={"Notes"}>
      <Box>
        <ViewMoreTextArea
          text={description}
          linesThreshold={8}
          styles={{ fontSize: [2, 3], whiteSpace: "pre-wrap" }}
        />
      </Box>
    </TrackInfoSection>
  ) : (
    <></>
  );
};

type TrackInfoProps = {
  track: Tracks;
  resaleRoyalty: number;
};

const TrackInfo = ({ track, resaleRoyalty }: TrackInfoProps) => {
  return (
    <TrackInfoContainer>
      <Notes description={track.description} />
      <Bookmarks trackId={track.id} />
      <Playlists trackId={track.id} />
      <TokenInfo track={track} resaleRoyalty={resaleRoyalty} />
    </TrackInfoContainer>
  );
};

export default TrackInfo;
