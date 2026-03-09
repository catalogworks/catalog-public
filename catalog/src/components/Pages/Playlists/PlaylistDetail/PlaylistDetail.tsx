// Components
import { Box } from "theme-ui";
import StyledInputError from "@/components/styled/inputs/InputError";
import AddToPlaylistModal from "@/components/modals/playlists/AddToPlaylistModal";
import StickyHeader from "../components/StickyHeader";
import Content from "../components/Content";
import BackButton from "@/components/buttons/back/BackButton";
import EditPlaylistButton from "../components/EditPlaylistButton";

// Hooks
import { useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import useMusicPlayer from "@/hooks/useMusicPlayer";
import usePrevious from "@/hooks/usePrevious";
import usePlaylistTokensFetcher from "@/hooks/usePlaylistTokensFetcher";
import { usePlaylistPagination } from "@/hooks/usePlaylistPagination";
import useIsScrollPastRef from "@/hooks/useIsScrolledPastRef";

// Context
import { ModalContext, UserContext } from "@/store";

// Constants
import { CONNECT_MODAL, ADD_TO_PLAYLIST_MODAL } from "@/constants/modals";

// Utils
import { combineTokensAndTracksForPlaylist } from "@/utils/records";

// Types
import { Tracks } from "@/types/__generated__/hasura/types";
import { GridItemRecord } from "@/types/record";
import { ModalContextType, UserContextType } from "@/types/store";
import { RecursivePartial } from "@/types/misc";

const PlaylistPage = () => {
  const [modalTrack, setModalTrack] = useState<RecursivePartial<Tracks>>(null);
  const [tracks, setTracks] = useState<Tracks[]>(null);
  const [records, setRecords] = useState<GridItemRecord[]>([]);
  const [currentRecord, setCurrentRecord] = useState<Tracks>(null);
  const [playlistPlaying, setPlaylistPlaying] = useState<boolean>(false);

  // Contexts
  const router = useRouter();
  const { isOpen, modalType, openModal } =
    useContext<ModalContextType>(ModalContext);
  const [{ authenticated, isMobile, user, loading: loadingUser }] =
    useContext<UserContextType>(UserContext);

  const playlistId = router.query.playlistId as string;

  const {
    playlist,
    hasMore,
    isLoading,
    error,
    fetchNextPage,
    playlistTokenIds,
  } = usePlaylistPagination({ playlistId });

  const { tokenData, fetchTokensError } =
    usePlaylistTokensFetcher(playlistTokenIds);

  const { playing, playerTrack, thisPlaylistIsQueued } = useMusicPlayer(
    currentRecord,
    tracks,
    playlist,
  );

  const userIsPlaylistCreator =
    playlist?.creator?.id && user?.id === playlist.creator.id;

  useEffect(() => {
    if (isLoading || loadingUser) return;

    if (playlist.tracks.length && user) {
      if (playlist.isPrivate && playlist.creator.id !== user.id) {
        router.push("/404");
      }
    }
  }, [isLoading, loadingUser, playlist, user, router]);
  const prevTracks = usePrevious(tracks);

  // Feature a record
  useEffect(() => {
    if (playlist) {
      const newTracks = playlist.tracks.map((t) => t.track);
      if (!tracks || newTracks !== prevTracks) {
        setTracks(newTracks);
      }
      // If we're not playing a song and we don't already have a currentRecord, set one
      if (playlist.tracks?.length && !playerTrack?.id && !currentRecord) {
        setCurrentRecord(playlist.tracks[0].track);
      }
      // If a new song is playing (that's in the playlist), update the featured record with it
      if (
        playerTrack.id &&
        playerTrack.id !== currentRecord?.id &&
        playlist.tracks.find((t) => t.track.id === playerTrack.id)
      ) {
        setCurrentRecord(playerTrack);
      }
    }
  }, [playlist, playerTrack, currentRecord]);

  // Set list of joined tracks/nfts
  useEffect(() => {
    if (tracks && tokenData?.length) {
      const combinedRecords = combineTokensAndTracksForPlaylist(
        tokenData,
        tracks,
      );
      setRecords(combinedRecords.filter((r) => !!r)); // protect against burned records
    } else if (fetchTokensError) {
      console.error(fetchTokensError);
    }
  }, [tracks, tokenData, fetchTokensError]);

  // Show spinny record view once playing
  useEffect(() => {
    if (playing && !playlistPlaying && thisPlaylistIsQueued) {
      setPlaylistPlaying(true);
    }
  }, [playing, playlistPlaying, thisPlaylistIsQueued]);

  const handleAddTrackToPlaylistClick = (track: RecursivePartial<Tracks>) => {
    if (authenticated) {
      setModalTrack(track);
      openModal(ADD_TO_PLAYLIST_MODAL);
    } else {
      openModal(CONNECT_MODAL);
    }
  };

  // Show sticky header when scrolling past ref
  const headerRef = useRef(null);
  const isScrolledPastRef = useIsScrollPastRef(headerRef);

  if (isLoading) return null;

  if (error instanceof Error) {
    return <StyledInputError text={error.message} large={true} />;
  }

  return (
    <>
      <Box
        sx={{
          width: "100vw",
          mx: "auto",
          bg: "background",
          minHeight: "calc(100vh - 50px)",
        }}
      >
        <BackButton />
        {userIsPlaylistCreator && !isMobile && (
          <EditPlaylistButton playlistId={playlist.id} />
        )}
        {isScrolledPastRef && playlist && <StickyHeader playlist={playlist} />}

        <Content
          playlist={playlist}
          records={records}
          fetchNftsError={fetchTokensError}
          handleAddTrackToPlaylistClick={handleAddTrackToPlaylistClick}
          showPrivatePill={userIsPlaylistCreator && playlist?.isPrivate}
          isMobile={isMobile}
          headerRef={headerRef}
          fetchNextPage={fetchNextPage}
          hasMore={hasMore}
        />
      </Box>

      {isOpen && modalType === ADD_TO_PLAYLIST_MODAL && (
        <AddToPlaylistModal track={modalTrack} userId={user?.id} />
      )}
    </>
  );
};

export default PlaylistPage;
