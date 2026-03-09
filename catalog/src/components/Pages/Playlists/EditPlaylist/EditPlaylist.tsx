// Components
import Head from "next/head";
import { Box, Button, Divider, Flex, Grid, Heading, Label } from "theme-ui";
import {
  StyledClose,
  StyledImagePreview,
  StyledFileInputText,
  StyledImageFileInput,
} from "../styles";
import DeletePlaylistModal from "@/components/modals/playlists/DeletePlaylistModal";
import StyledInputError from "@/components/styled/inputs/InputError";
import FileUpload from "@/components/styled/inputs/FileUpload";
import PlaylistInfoForm from "../PlaylistInfoForm";
import Spinner from "@/components/Spinner";
import MiniTrackItemContainer from "../components/MiniTrackItemContainer";

// Hooks
import { useContext, useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";

// GQL
import { makeGqlRequest } from "@/utils/services";
import { GET_PLAYLIST_BY_ID } from "@/gql/queries";

// Context
import { ModalContext, UserContext } from "store";

// Utils
import {
  constructPlaylistCoverImgFilePath,
  generatePlaylistSlug,
} from "@/utils/playlists";
import { updateCoverImage } from "@/utils/playlists";
import { getIpfsUri } from "@/utils/ipfs";
import { isEqual } from "lodash";

// Actions
import {
  updatePlaylist,
  deletePlaylist,
  updatePlaylistWithTracks,
} from "@/actions/playlists";
import { uploadImageToFilebase } from "@/utils/upload";

// Constants
import { DELETE_PLAYLIST_MODAL } from "@/constants/modals";
import {
  SUPPORTED_IMAGE_FORMATS,
  MAX_FILE_SIZE_COVER_ART,
  PLAYLIST,
  ALBUM,
  EP,
} from "@/constants/playlist";

// Types
import type { GetPlaylistByIdQuery } from "@/types/__generated__/hasura/types";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

// Fetchers
const playlistFetcher = async ({ queryKey }: { queryKey: any[] }) => {
  const [query, playlistId] = queryKey;
  return playlistId
    ? await makeGqlRequest(query, {
        playlistId,
        chainsToIgnore: [BASE_SEPOLIA, BASE],
      })
    : null;
};
const EditPlaylist = () => {
  const router = useRouter();

  const { isOpen, modalType, openModal, closeModal } = useContext(ModalContext);

  // User
  const [userState] = useContext(UserContext);
  const {
    user: { id: userId, handle, isArtist },
  } = userState;

  // Fetch playlist data
  const { data: playlistData, error: fetchPlaylistError } = useQuery(
    [GET_PLAYLIST_BY_ID, router.query.playlistId],
    playlistFetcher,
  );
  const inputPlaylist = playlistData as GetPlaylistByIdQuery;
  const playlist = inputPlaylist?.playlists_by_pk;

  const [tracklist, setTracklist] = useState(null);
  const [originalTracklist, setOriginalTracklist] = useState(null);

  const [coverImgError, setCoverImgError] = useState(null);
  const [coverImgFile, setCoverImgFile] = useState(null);
  const [coverImgPreview, setCoverImgPreview] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const [deletingPlaylist, setDeletingPlaylist] = useState(false);
  const [deletePlaylistError, setDeletePlaylistError] = useState(false);

  const availableTypes = isArtist ? [ALBUM, EP, PLAYLIST] : [PLAYLIST];

  const [formData, setFormData] = useState({
    type: PLAYLIST,
    title: "",
    notes: "",
    isPrivate: null,
  });

  const validPlaylist = formData.title && coverImgPreview;

  const goBack = () => {
    window.history.length === 1 || window.history.length === 2
      ? router.push("/")
      : router.back();
  };

  // redirect to 404 if user can't view playlist
  useEffect(() => {
    if (userId && playlistData && !playlist) {
      router.push("/404");
    }
  }, [userId, playlistData, playlist, router]);

  // populate formData & tracklist after fetching the playlist
  useEffect(() => {
    if (playlist) {
      setFormData({
        type: playlist.type,
        title: playlist.title,
        notes: playlist.description,
        isPrivate: playlist.isPrivate,
      });
      setCoverImgPreview(getIpfsUri(playlist.ipfs_hash_cover_img));
      const tracks = playlist.tracks.map((track, i) => ({
        ...track, // for showing title & thumbnail
        playlist_id: playlist.id,
        track_id: track.track.id,
        order: i + 1,
      }));
      setTracklist(tracks);
      setOriginalTracklist(tracks);
    }
  }, [playlist]);

  const updateImage = (e) => {
    updateCoverImage(e, setCoverImgError, setCoverImgFile, setCoverImgPreview);
  };
  const removeCoverImg = () => {
    setCoverImgError(null);
    setCoverImgFile(null);
    setCoverImgPreview(null);
  };

  const setPrivacy = (isPublic: boolean) => {
    setFormData({ ...formData, isPrivate: !isPublic });
  };

  const handleDeletePlaylist = async () => {
    setDeletePlaylistError(null);
    setDeletingPlaylist(true);
    try {
      await deletePlaylist(playlist.id);
      closeModal();
      return router.push(`/${handle}?tab=playlists`);
    } catch (err) {
      setDeletePlaylistError(err);
      setDeletingPlaylist(false);
    }
  };

  const handleFormChange = ({ target: { value, name } }) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmitUpdate = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setSaveError(null);
    setSaving(true);

    let ipfs_hash_cover_img: string;

    if (coverImgFile) {
      // Upload image to Filebase
      const slug = generatePlaylistSlug(formData.title, userId);
      const path = constructPlaylistCoverImgFilePath(slug, coverImgFile.type);
      try {
        const uploadedImg = await uploadImageToFilebase(coverImgFile, path);
        ipfs_hash_cover_img = uploadedImg;
      } catch (err) {
        console.error(`Failed to upload cover image: ${err}`);
        setSaveError({ message: "Failed to upload cover image" });
        setSaving(false);
      }
    } else {
      ipfs_hash_cover_img = playlist.ipfs_hash_cover_img;
    }

    const updatedPlaylistData = {
      ...playlist,
      ...formData,
      description: formData.notes,
      ipfs_hash_cover_img,
    };

    try {
      const tracklistChanged = !isEqual(tracklist, originalTracklist);
      tracklistChanged
        ? await updatePlaylistWithTracks(updatedPlaylistData, tracklist)
        : await updatePlaylist(updatedPlaylistData);
      return router.push(`/playlists/${playlist.id}`);
    } catch (err) {
      console.error(err);
      setSaveError(err);
    }
    setSaving(false);
  };

  // Hide playlist if user can't view it
  if (!playlist) {
    return (
      <Grid sx={{ placeItems: "center", height: "100vh" }}>
        <Spinner />
      </Grid>
    );
  }
  if (fetchPlaylistError) {
    return (
      <Grid sx={{ placeItems: "center", height: "100vh" }}>
        <StyledInputError
          text="There was an error fetching your playlist"
          large={true}
        />
      </Grid>
    );
  }
  return (
    <>
      <Head>
        <title>Edit playlist</title>
      </Head>

      <Box variant="layouts.sm" sx={{ pb: 6, pt: 7 }}>
        <Flex sx={{ justifyContent: "space-between" }}>
          <Heading sx={{ fontSize: [5, 5] }}>Edit playlist</Heading>
          <Button
            variant="textButton"
            onClick={() => openModal(DELETE_PLAYLIST_MODAL)}
            sx={{ color: "red", maxWidth: "150px" }}
          >
            Delete playlist
          </Button>
        </Flex>
        <Divider />

        <Flex sx={{ width: "100%" }}>
          <Flex sx={{ flexDirection: "column", width: "50%" }}>
            <FileUpload>
              {coverImgPreview ? (
                <Grid columns={"1fr 2fr 1fr"}>
                  <Box />
                  <StyledImagePreview src={coverImgPreview} />
                  <StyledClose onClick={removeCoverImg} />
                </Grid>
              ) : (
                <Box>
                  <StyledImageFileInput
                    accept={SUPPORTED_IMAGE_FORMATS}
                    onChange={updateImage}
                  />
                  <StyledFileInputText>
                    <Heading>Drag & drop cover image</Heading>
                    Playlists support .png and .jpg files under{" "}
                    {MAX_FILE_SIZE_COVER_ART} MB.
                  </StyledFileInputText>
                </Box>
              )}
            </FileUpload>
            {coverImgError && (
              <StyledInputError
                text={coverImgError?.message ?? JSON.stringify(coverImgError)}
              />
            )}

            <Flex sx={{ flexDirection: "column" }}>
              <Label mb={2}>Records</Label>
              <Divider sx={{ mb: 0 }} />
              {tracklist ? (
                <MiniTrackItemContainer
                  tracklist={tracklist}
                  setTracklist={setTracklist}
                />
              ) : (
                <Spinner />
              )}
            </Flex>
          </Flex>

          <PlaylistInfoForm
            isArtist={isArtist}
            formData={formData}
            availableTypes={availableTypes}
            validPlaylist={validPlaylist}
            saving={saving}
            saveError={saveError}
            goBack={goBack}
            setPrivacy={setPrivacy}
            handleFormChange={handleFormChange}
            handleSubmit={handleSubmitUpdate}
          />
        </Flex>
      </Box>

      {isOpen && modalType === DELETE_PLAYLIST_MODAL && (
        <DeletePlaylistModal
          deletingPlaylist={deletingPlaylist}
          deletePlaylistError={deletePlaylistError}
          handleDeletePlaylist={handleDeletePlaylist}
          closeModal={closeModal}
        />
      )}
    </>
  );
};

export default EditPlaylist;
