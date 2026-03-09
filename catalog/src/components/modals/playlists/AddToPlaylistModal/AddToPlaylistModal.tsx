// Components
import { Box, Button, Divider, Flex, Grid, Link, Text } from "theme-ui";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import StyledInputError from "@/components/styled/inputs/InputError";
import StyledInfoCard from "@/components/styled/info/InfoCard";
import { StyledMiniPlaylistDetail } from "./MiniPlaylistDetail";
import Spinner from "@/components/Spinner";
import Image from "next/legacy/image";
import mixpanel from "mixpanel-browser";

// Hooks
import { forwardRef, Ref, useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";

// GQL
import { GET_PLAYLISTS_BY_USER_ID } from "@/gql/queries";
import { makeGqlRequest } from "@/utils/services";

// Store
import { ModalContext, UserContext } from "@/store";

// Actions
import {
  addTrackToPlaylist,
  updatePlaylistWithTracks,
} from "@/actions/playlists";

// Constants
import { ACTIONS } from "@/constants/modals";

// Types
import { GetPlaylistsByUserIdQuery } from "@/types/__generated__/hasura/types";
import { AddToPlaylistModalProps } from "@/types/playlists";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

// Fetchers
const playlistsFetcher = async ({ queryKey }) => {
  const [query, userId] = queryKey;
  return userId ? await makeGqlRequest(query, {
    userId,
    chainsToIgnore: [BASE, BASE_SEPOLIA]
  }) : null;
};

const AddToPlaylistModal = ({
  track,
  userId,
  dispatch,
  resetModalFromPlayer,
}: AddToPlaylistModalProps) => {
  const router = useRouter();
  const { closeModal } = useContext(ModalContext);
  const [{ isMobile }] = useContext(UserContext);
  const [addTrackToPlaylistError, setAddTrackToPlaylistError] = useState(null);

  // Fetch the user's playlists
  const {
    data: playlistsData,
    error: fetchPlaylistsError,
    refetch: refetchPlaylists,
  } = useQuery([GET_PLAYLISTS_BY_USER_ID, userId], playlistsFetcher, {
    enabled: !!userId, // The query will not execute until the userId exists
  });

  const inputPlaylistsData = playlistsData as GetPlaylistsByUserIdQuery;
  const playlists = inputPlaylistsData?.playlists;

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Add track to playlist" },
    });
  }, []);

  const handleClose = () => {
    resetModalFromPlayer && resetModalFromPlayer();
    closeModal();
  };

  const handleRouteChange = (e) => {
    e.preventDefault();
    router.push(`/playlists/new/${track.id}`);
    handleClose();
  };

  const handleToggleTrackInPlaylistClick = async (playlist) => {
    setAddTrackToPlaylistError(null);
    try {
      // if the track is already in the playlist, remove it
      if (playlist.tracks.find((t) => t.track.id === track.id)) {
        const filteredTracks = playlist.tracks.filter(
          (t) => t.track.id !== track.id,
        );
        const tracks = filteredTracks.map((t, i) => ({
          playlist_id: playlist.id,
          track_id: t.track.id,
          order: i + 1,
        }));
        await updatePlaylistWithTracks(playlist, tracks);
      } else {
        // otherwise, add the track to the playlist
        await addTrackToPlaylist(track, playlist);
        mixpanel.track("Add Track to Space", {
          track_name: `${track.title} - ${track.artist.handle}`,
          space_name: playlist.title,
        });
      }
    } catch (err) {
      console.error(err);
      setAddTrackToPlaylistError(err);
    }

    refetchPlaylists();
  };

  interface Props {
    href?: string;
  }

  // eslint-disable-next-line react/display-name
  const CreatePlaylistButton = forwardRef(
    (props: Props, ref: Ref<HTMLAnchorElement>) => {
      const { href } = props;
      return (
        <Link
          href={href}
          ref={ref}
          onClick={(e) => handleRouteChange(e)}
          sx={{ "&:hover": { opacity: 1 } }}
        >
          <Button
            variant="textButton"
            color="text2"
            sx={{ mt: 4, width: "100%" }}
          >
            <Flex sx={{ alignItems: "center", justifyContent: "center" }}>
              <Image
                alt="plus"
                width={20}
                height={20}
                src="/assets/icons/misc/plus-text2.svg"
              />
              <Text
                ml={2}
                sx={{
                  fontVariationSettings: `'wght' 400`,
                  color: "text2",
                }}
              >
                Create new playlist
              </Text>
            </Flex>
          </Button>
        </Link>
      );
    },
  );

  if (!playlists) {
    return (
      <Grid sx={{ placeItems: "center" }}>
        <Spinner />
      </Grid>
    );
  }
  if (fetchPlaylistsError) {
    return (
      <StyledInputError text={"We're having trouble loading your playlists"} />
    );
  }
  if (!track) {return null;}
  return (
    <Box>
      <StyledMiniTrackDetail track={track} />
      {playlists?.length ? (
        <Box>
          {playlists.map((playlist) => (
            <StyledMiniPlaylistDetail
              key={playlist.id}
              playlist={playlist}
              trackIsInPlaylist={
                !!playlist.tracks.find((t) => t.track.id === track.id)
              }
              closeModal={() => handleClose()}
              handleToggleTrackInPlaylistClick={
                handleToggleTrackInPlaylistClick
              }
            />
          ))}
        </Box>
      ) : (
        <Box>
          <StyledInfoCard
            text={"You haven't created any playlists"}
            styles={{
              my: 4,
              color: "text3",
            }}
          />
        </Box>
      )}
      {addTrackToPlaylistError && (
        <StyledInputError text="Sorry, that didn't work for some reason" />
      )}
      {!isMobile && (
        <>
          <Divider />
          <CreatePlaylistButton />
        </>
      )}
    </Box>
  );
};

export default AddToPlaylistModal;
