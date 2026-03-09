// Components
import { Box, Divider, Flex, Grid, Heading, Label } from "theme-ui";
import {
  StyledClose,
  StyledImagePreview,
  StyledFileInputText,
  StyledImageFileInput,
} from "../styles";
import PlaylistInfoForm from "../PlaylistInfoForm";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import FileUpload from "@/components/styled/inputs/FileUpload";
import StyledInputError from "@/components/styled/inputs/InputError";
import Head from "next/head";

// Hooks
import { useContext, useMemo, useState, useEffect } from "react";
import { useRouter } from "next/router";

// Context
import { UserContext } from "store";

// Utils
import { updateCoverImage } from "@/utils/playlists";

// Actions
import { createPlaylist } from "@/actions/playlists";

// Constants
import {
  SUPPORTED_IMAGE_FORMATS,
  MAX_FILE_SIZE_COVER_ART,
  PLAYLIST,
  ALBUM,
  EP,
} from "@/constants/playlist";

const CreatePlaylist = ({ track }) => {
  const router = useRouter();

  // User
  const [userState] = useContext(UserContext);
  const {
    loading: userLoading,
    user: { id: userId, isArtist },
  } = useMemo(() => userState, [userState]);

  const [coverImgError, setCoverImgError] = useState(null);
  const [coverImgFile, setCoverImgFile] = useState(null);
  const [coverImgPreview, setCoverImgPreview] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const availableTypes = useMemo(
    () => (isArtist ? [PLAYLIST, ALBUM, EP] : [PLAYLIST]),
    [isArtist],
  );

  const [formData, setFormData] = useState({
    type: availableTypes[0],
    title: "",
    notes: "",
    isPrivate: false,
  });

  const validPlaylist = useMemo(
    () => formData.title && coverImgPreview,
    [formData, coverImgPreview],
  );

  const goBack = () => {
    window.history.length === 1 || window.history.length === 2
      ? router.push("/")
      : router.back();
  };

  // redirect if user isn't logged in
  useEffect(() => {
    if (!userId && !userLoading) goBack();
  }, [userId]);

  const updateImage = (e) => {
    updateCoverImage(e, setCoverImgError, setCoverImgFile, setCoverImgPreview);
  };
  const removeCoverImg = () => {
    setCoverImgError(null);
    setCoverImgFile(null);
    setCoverImgPreview(null);
  };

  const setPrivacy = (isPublic) => {
    setFormData({ ...formData, isPrivate: !isPublic });
  };

  const handleFormChange = ({ target: { value, name } }) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmitCreate = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setSaveError(null);

    const playlist = {
      ...formData,
      coverImgFile,
      userId,
    };

    try {
      setSaving(true);
      const { insert_playlists_one: createdPlaylist } = await createPlaylist(
        playlist,
        track,
        userId,
      );
      return router.push(`/playlists/${createdPlaylist.id}`);
    } catch (err) {
      console.error(err);
      setSaveError(err);
    }
    setSaving(false);
  };

  return (
    <>
      <Head>
        <title>Create a new playlist</title>
        <meta name="robots" content="noindex" />
      </Head>

      <Box variant="layouts.sm" sx={{ pb: 6, pt: 7 }}>
        <Heading sx={{ fontSize: [5, 5] }}>Create a new playlist</Heading>
        <Divider />

        <Flex sx={{ width: "100%" }}>
          <Flex sx={{ flexDirection: "column", width: "50%" }}>
            <FileUpload>
              {coverImgFile ? (
                <Grid columns={"1fr 2fr 1fr"}>
                  <Box></Box>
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
                    Playlists support .png and .jpg files up to{" "}
                    {MAX_FILE_SIZE_COVER_ART} MB
                  </StyledFileInputText>
                </Box>
              )}
            </FileUpload>
            {coverImgError && (
              <StyledInputError
                text={coverImgError?.message ?? JSON.stringify(coverImgError)}
              />
            )}

            <Label>Records</Label>
            <Divider />
            <Box sx={{ mt: 2 }}>
              <StyledMiniTrackDetail track={track} />
            </Box>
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
            handleSubmit={handleSubmitCreate}
          />
        </Flex>
      </Box>
    </>
  );
};

export default CreatePlaylist;
