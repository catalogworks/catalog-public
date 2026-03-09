// Components
import { Box, Divider, Flex } from "theme-ui";
import MiniTrackItem from "./MiniTrackItem";

// Hooks
import { useCallback, memo } from "react";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";

export interface PlaylistTrack {
  track: Tracks;
  track_id: string;
  playlist_id: string;
  order: number;
}

interface MiniTrackItemContainerProps {
  tracklist: PlaylistTrack[];
  setTracklist: (tracks: PlaylistTrack[]) => void;
}

// eslint-disable-next-line react/display-name
const MiniTrackItemContainer = memo(
  ({ tracklist, setTracklist }: MiniTrackItemContainerProps) => {
    const removeTrack = (trackId: string) => {
      const newTracksOrder = tracklist.filter((t) => t.track_id !== trackId);
      newTracksOrder.forEach((t, i) => ({ ...t, order: i + 1 }));
      setTracklist(newTracksOrder);
    };

    const findTrack = useCallback(
      (id: string) => {
        const track = tracklist.filter((t) => `${t.track_id}` === id)[0];
        return { track, index: tracklist.indexOf(track) };
      },
      [tracklist],
    );

    const moveTrack = useCallback(
      (id: string, atIndex: number) => {
        const newTracksOrder = tracklist;
        const { track, index } = findTrack(id);
        newTracksOrder.splice(index, 1);
        newTracksOrder.splice(atIndex, 0, track);

        const reorderedTracks = newTracksOrder.map((t, i) => ({
          ...t,
          order: i + 1,
        }));
        setTracklist(reorderedTracks);
      },
      [tracklist, findTrack, setTracklist],
    );

    return (
      <Flex sx={{ flexDirection: "column" }}>
        {tracklist.map((track, i) => (
          <Box key={track.track_id}>
            <MiniTrackItem
              track={track.track}
              disableDelete={tracklist.length === 1}
              removeTrack={removeTrack}
              moveTrack={moveTrack}
              findTrack={findTrack}
              index={i}
            />
            {i < tracklist.length - 1 && <Divider my={0} />}
          </Box>
        ))}
      </Flex>
    );
  },
);

export default MiniTrackItemContainer;
