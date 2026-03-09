// Components
import { Flex, Grid } from "theme-ui";
import * as Sentry from "@sentry/react";
import Head from "next/head";
import UploadOptionSelector from "./components/UploadOptionSelector";
import UploadAudio from "./components/UploadAudio";
import UploadArtwork from "./components/UploadArtwork";
import UploadMetadata from "./components/UploadMetadata/UploadMetadata";
import UploadLoading from "./components/UploadLoading/UploadLoading";
import UploadSection from "./components/UploadSection";
import StyledBanner from "@/components/styled/info/Banner";
import NavItem from "./components/NavItem";
import Splits from "@/components/Pages/Splits/components/Splits";

// Context
import { UserContext } from "@/store";

// Hooks
import { useContext, useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import { useAccount } from "wagmi";
import { useImageInput } from "@/hooks/useImageInput";
import useRecordSplit from "@/hooks/useRecordSplit";

// Actions
import { uploadTrack, uploadTrackChunked } from "@/actions/tracks";

// Utils
import { isValidPercentageInput, isValidTrackNumberInput } from "@/utils/forms";
import { makeGqlRequest } from "@/utils/services";
import { GET_UPLOADS_COUNT_BY_USER_ID } from "@/gql/queries";

// Constants
import { VIEW_SPLIT } from "@/constants/nav";
import {
  MAX_FILE_SIZE_COVER_ART,
  MIN_WIDTH_COVER_ART,
} from "@/constants/record";

const START = "START";
const AUDIO = "AUDIO";
const ARTWORK = "ARTWORK";
const METADATA = "METADATA";
const SPLIT = "SPLIT";

const EMPTY_FORM_DATA = {
  title: "",
  description: "",
  artistFee: "10",
  royaltyPayoutAddress: "",
  trackNumber: "",
  projectTitle: "",
  projectNotes: "",
  tags: [],
  optIntoCosigns: true,
};

const Upload = () => {
  const router = useRouter();
  const { chain } = useAccount();
  const [{ user }] = useContext(UserContext);
  const [splitToUpload, setSplitToUpload] = useState(null);
  const [numUploads, setNumUploads] = useState("⏳");
  const [nav, setNav] = useState(START);
  const [splitView, setSplitView] = useState(VIEW_SPLIT);
  const updatePage = (page) => {
    setNav(page);
    setError(null);
  };

  // Form Data
  const [audioFile, setAudioFile] = useState(null);

  const {
    imageFile,
    imagePreview,
    imageError,
    onImageFileChange,
    removeImage,
  } = useImageInput(MAX_FILE_SIZE_COVER_ART, MIN_WIDTH_COVER_ART, true);

  const [formData, setFormData] = useState(EMPTY_FORM_DATA);

  // Form state
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [canSubmit, setCanSubmit] = useState(false);
  let uploadedTrack = null;

  const { recipients, setRecipients, recipientAvatars } = useRecordSplit();

  const addSplitAsRoyaltyPayoutAddress = useCallback(
    (splitAddress) => {
      setFormData({ ...formData, royaltyPayoutAddress: splitAddress });
    },
    [formData],
  );
  const deleteSplitAsRoyaltyPayoutAddress = () => {
    setSplitToUpload(null);
    setRecipients([]);
    setFormData({ ...formData, royaltyPayoutAddress: "" });
  };

  const prevSelectedSplitRef = useRef();
  useEffect(() => {
    if (splitToUpload && splitToUpload !== prevSelectedSplitRef.current) {
      addSplitAsRoyaltyPayoutAddress(splitToUpload.id);
      prevSelectedSplitRef.current = splitToUpload;
    }
  }, [splitToUpload, addSplitAsRoyaltyPayoutAddress]);

  useEffect(() => {
    if (!router.asPath.includes("upload")) {
      setSplitToUpload(null);
    }
  }, [router, setSplitToUpload]);

  useEffect(() => {
    if (error?.message) {
      setError(error.message);
    } else if (error === "Network Error") {
      setError("There was a network problem. Please refresh and try again.");
    } else {
      setError(error);
    }
  }, [error]);

  useEffect(() => {
    const getUploadsCount = async () => {
      const data = await makeGqlRequest(GET_UPLOADS_COUNT_BY_USER_ID, {
        userId: user.id,
      });
      const count = data.uploads_aggregate.aggregate.count;
      setNumUploads(count);
    };
    if (user.id && !user?.uploads?.length) {
      getUploadsCount();
    } else if (user?.uploads?.length) {
      setNumUploads(user.uploads.length);
    }
  }, [user]);

  useEffect(() => {
    if (nav === START) {
      setAudioFile(null);
      removeImage();
      setFormData(EMPTY_FORM_DATA);
    }
  }, [nav]);

  useEffect(() => {
    setCanSubmit(
      !!audioFile &&
        !!imageFile &&
        !!formData.title &&
        !!formData.artistFee &&
        Number(formData.artistFee) <= 50,
    );
  }, [audioFile, imageFile, formData]);

  const handleSubmit = async (e) => {
    setUploadProgress(0);
    e.preventDefault();
    setError(null);
    setUploading(true);

    const {
      title,
      description,
      artistFee,
      royaltyPayoutAddress,
      trackNumber,
      projectTitle,
      projectNotes,
      tags,
      optIntoCosigns,
    } = formData;

    try {
      const payload = new FormData();

      payload.append("audioFile", audioFile);
      payload.append("imageFile", imageFile);
      payload.append("title", title.trim());
      payload.append("description", description.trim());
      payload.append("artistFee", artistFee ? Number(artistFee) : 0);
      payload.append(
        "royaltyPayoutAddress",
        royaltyPayoutAddress ? royaltyPayoutAddress : user.id,
      );
      payload.append("userId", user.id);
      payload.append("chainId", chain?.id);
      payload.append("trackNumber", trackNumber ? Number(trackNumber) : null);
      payload.append("projectTitle", projectTitle.trim());
      payload.append("projectNotes", projectNotes.trim());
      payload.append("tags", tags);
      payload.append("optOutOfCosigns", !optIntoCosigns);

      // Use chunked uploader for files larger than 600MB
      if (audioFile.size && audioFile.size > 600 * 1024 * 1024) {
        uploadedTrack = await uploadTrackChunked(payload, setUploadProgress);
      } else {
        uploadedTrack = await uploadTrack(payload, setUploadProgress);
      }

      uploadedTrack && router.push("/press");
    } catch (e) {
      Sentry.captureException(e);
      uploadedTrack && router.push("/press");
      const err = e?.response?.data?.message || e?.message;
      console.error({ e, err });
      setUploadProgress(0);
      setUploading(false);
      setError(err);
    }
  };

  const handleFormChange = ({ target: { value, name } }) => {
    if (
      (name === "artistFee" && !isValidPercentageInput(value)) ||
      (name === "trackNumber" && !isValidTrackNumberInput(value))
    ) {
      return;
    }
    if (name === "optIntoCosigns") {
      return setFormData({
        ...formData,
        optIntoCosigns: !formData.optIntoCosigns,
      });
    }
    setFormData({ ...formData, [name]: value });
  };

  const clearProjectInfo = () => {
    setFormData({
      ...formData,
      projectTitle: "",
      projectNotes: "",
      trackNumber: "",
    });
  };

  const returnToStart = () => {
    router.push("/upload");
    updatePage(START);
  };

  const renderUploadSection = () => {
    return (
      <Grid sx={{ placeItems: "center", textAlign: "center", width: "100%" }}>
        <UploadSection desiredNav={START} navState={nav}>
          <UploadOptionSelector
            setNavAudio={() => updatePage(AUDIO)}
            numUploads={numUploads}
            name={user.name}
          />
        </UploadSection>
        <UploadSection desiredNav={AUDIO} navState={nav}>
          <UploadAudio
            audioFile={audioFile}
            setAudioFile={setAudioFile}
            setError={setError}
            goBack={returnToStart}
            goForward={() => updatePage(ARTWORK)}
            clearAudio={() => setAudioFile(null)}
            uploadProgress={uploadProgress}
            setUploadProgress={setUploadProgress}
          />
        </UploadSection>
        <UploadSection desiredNav={ARTWORK} navState={nav}>
          <UploadArtwork
            imageFile={imageFile}
            imagePreview={imagePreview}
            error={imageError}
            removeImage={removeImage}
            onImageFileChange={onImageFileChange}
            goBack={() => updatePage(AUDIO)}
            goForward={() => updatePage(METADATA)}
          />
        </UploadSection>
        <UploadSection desiredNav={METADATA} navState={nav}>
          <UploadMetadata
            formData={formData}
            handleFormChange={handleFormChange}
            clearProjectInfo={clearProjectInfo}
            canSubmit={canSubmit}
            splitToUpload={splitToUpload}
            addSplit={() => updatePage(SPLIT)}
            deleteSplit={deleteSplitAsRoyaltyPayoutAddress}
            setSplitView={setSplitView}
            handleSubmit={handleSubmit}
            goBack={() => updatePage(ARTWORK)}
            recipients={recipients}
            setRecipients={setRecipients}
            recipientAvatars={recipientAvatars}
          />
        </UploadSection>
        {error && <StyledBanner color="red" text={error} styles={{ mt: 5 }} />}
        {imageError && (
          <StyledBanner
            color="red"
            text={imageError.message ? imageError.message : error}
            styles={{ mt: 5 }}
          />
        )}
      </Grid>
    );
  };

  return (
    <>
      <Head>
        <title>Upload or press a record</title>
        <meta name="robots" content="noindex" />
      </Head>
      <Flex
        sx={{ flexDirection: "column", alignItems: "center", pt: 7, mt: 0 }}
      >
        {nav !== START && nav !== SPLIT && !uploading && !uploadedTrack && (
          <Flex sx={{ mb: 6, justifyContent: "center", fontSize: 2 }}>
            <Flex sx={{ justifyContent: "center" }}>
              <NavItem active={nav === AUDIO}>AUDIO</NavItem>
              <NavItem active={nav === ARTWORK}>COVER ART</NavItem>
              <NavItem active={nav === METADATA}>DETAILS</NavItem>
            </Flex>
          </Flex>
        )}
        {uploading && <UploadLoading uploadProgress={uploadProgress} />}
        {!uploading && !uploadedTrack && renderUploadSection()}
      </Flex>
      {nav === SPLIT && (
        <Splits
          splitView={splitView}
          setSplitView={setSplitView}
          updatePage={updatePage}
          setSplitToUpload={setSplitToUpload}
        />
      )}
    </>
  );
};

export default Upload;
