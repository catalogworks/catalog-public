// Components
import { Flex, Grid, Label, Message, Text } from "theme-ui";
import {
  StyledAddLinkButton,
  StyledDescriptionInput,
  StyledNameInput,
  StyledEditProfilePictureText,
  StyledImageError,
  StyledProfilePictureInput,
} from "./styles";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import CreateLinkItem from "./CreateLinkItem";
import Avatar from "@/components/Avatar";

// Hooks
import { useEffect, useMemo, useState } from "react";
import useImagePreview from "@/hooks/useImagePreview";
import { useUsers } from "@/hooks/useUsers";

// Utils
import { getLinkType, isValidUrl } from "@/utils/links";
import { requiredLabel } from "@/utils/forms";

// Constants
import { OTHER } from "@/constants/links";
import { ACTIONS } from "@/constants/modals";
import { SUPPORTED_IMAGE_FORMATS } from "@/constants/record";
import { MAX_DESCRIPTION_LENGTH } from "@/constants/user";
import {
  PROFILE_DESCRIPTION_TOO_LONG,
  PROFILE_DESCRIPTION_TOO_LONG_ERR,
  UNSUPPORTED_IMAGE_FORMAT_ERR,
  USER_NOT_UPDATED,
  USER_NOT_UPDATED_ERR,
} from "@/constants/errors";

const EditProfileModal = ({
  profileImageSrc,
  user,
  loadingUser,
  postSubmitEdit,
  dispatch,
}) => {
  // Form
  const [error, setError] = useState(null);
  const [imgError, setImgError] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [linkList, setLinkList] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  // Image
  const [imageFile, setImageFile] = useState(null);
  const [hovering, setHovering] = useState(false);

  const [imagePreview, setImagePreview] = useImagePreview(profileImageSrc);

  // User
  const { id, name, description, links } = useMemo(() => user, [user]);
  const { updateUserProfile } = useUsers();

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Edit profile" },
    });
  }, []);

  // Init linkList with users links
  useEffect(() => {
    if (links)
      setLinkList(
        links.map(({ type, url, user_id }) => ({ type, url, user_id })),
      );
  }, [links]);

  useEffect(() => {
    if (name) setFormData({ ...formData, name, description });
  }, [name, description]);

  const handleFormChange = ({ target: { value, name } }) => {
    setProfileSaved(false);
    if (name === "description" && value.length > MAX_DESCRIPTION_LENGTH) {
      setError(PROFILE_DESCRIPTION_TOO_LONG_ERR);
    } else {
      setError(null);
    }
    setFormData({ ...formData, [name]: value });
  };

  const onImageFileChange = async (e) => {
    setImgError(null);
    const imageFile = e.target.files[0];
    setProfileSaved(false);
    if (!SUPPORTED_IMAGE_FORMATS.includes(imageFile.type)) {
      return setImgError(UNSUPPORTED_IMAGE_FORMAT_ERR);
    }
    setImageFile(imageFile);
    setImagePreview(await readURI(imageFile));
  };

  const readURI = (file) =>
    new Promise((resolve) => {
      if (file) {
        let reader = new FileReader();
        reader.onload = function (e) {
          const imageURI = e.target.result;
          resolve(imageURI);
        };
        reader.readAsDataURL(file);
      }
    });

  const addLink = () => {
    setProfileSaved(false);
    const emptyLink = { url: "", type: OTHER, user_id: user.id };
    const newList = [...linkList, emptyLink];
    setLinkList(newList);
  };

  const removeLink = (index) => {
    setProfileSaved(false);
    let newLinks = [...linkList];
    newLinks.splice(index, 1);
    setLinkList(newLinks);
  };

  const handleLinkChange = ({ target: { value } }, index) => {
    setProfileSaved(false);
    const url = value;
    const type = getLinkType(url);
    const link = linkList[index];
    const newLink = { ...link, url, type };

    let newLinks = [...linkList];
    newLinks[index] = newLink;

    setLinkList(newLinks);
  };

  const validateLinks = (unvalidatedLinks) => {
    const err = { ...USER_NOT_UPDATED_ERR, errors: { unvalidatedLinks: true } };

    unvalidatedLinks.forEach((link) => {
      if (!isValidUrl(link.url)) throw err;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    setError(null);

    const { name, description } = formData;

    // Filter out any links that don't have url
    const links = linkList.filter(({ url }) => !!url);

    try {
      validateLinks(links);

      const payload = {
        user: {
          ...user,
          name: name.trim(),
          description: description?.trim(),
          links: linkList,
        },
        imageFile: imageFile ? imageFile : null,
      };

      await updateUserProfile(payload);
      setSavingProfile(false);
      setProfileSaved(true);
      setError(null);
      postSubmitEdit();
    } catch (err) {
      console.error(err);
      setSavingProfile(false);
      setProfileSaved(false);
      setError(err);
    }
  };

  const handleTextClick = () => {
    document.getElementById("avatarInput").click();
  };

  return (
    <>
      {/* <form onSubmit={handleSubmit}> */}
      <Flex sx={{ mb: 5, alignItems: "flex-start" }}>
        <Grid
          sx={{
            placeItems: "center",
            position: "relative",
            width: 300,
            height: 300,
            flexShrink: 0,
            m: "auto",
            borderRadius: "round",
          }}
        >
          <Avatar
            src={imagePreview}
            userId={id}
            size={300}
            quality={50}
            priority={true}
          />

          {hovering && (
            <StyledEditProfilePictureText
              onClick={handleTextClick}
              onMouseEnter={() => setHovering(true)}
            />
          )}

          <StyledProfilePictureInput
            onChange={onImageFileChange}
            disabled={loadingUser || savingProfile}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
          />

          {error?.type === USER_NOT_UPDATED && error.errors?.picture_uri && (
            <Text as="div" color="red">
              Error uploading your profile picture
            </Text>
          )}
        </Grid>

        {imgError && <StyledImageError message={imgError.message} />}

        <Flex sx={{ ml: 6, flexDirection: "column", minWidth: "350px" }}>
          <StyledNameInput
            label={requiredLabel("Name")}
            value={formData.name}
            onChange={handleFormChange}
            disabled={loadingUser || savingProfile}
          />
          {error?.type === USER_NOT_UPDATED && error.errors?.name && (
            <Text as="div" color="red">
              Invalid name
            </Text>
          )}

          <StyledDescriptionInput
            value={formData.description || ""}
            onChange={handleFormChange}
            disabled={loadingUser || savingProfile}
          />
          {error?.type === USER_NOT_UPDATED && error.errors?.description && (
            <Text as="div" color="red" sx={{ fontSize: 1 }}>
              Invalid description
            </Text>
          )}
          {error?.type === PROFILE_DESCRIPTION_TOO_LONG && (
            <Text as="div" color="red" sx={{ fontSize: 1 }}>
              {error.message}
            </Text>
          )}
        </Flex>
      </Flex>

      <Label>Links</Label>
      {linkList.map((link, i) => (
        <CreateLinkItem
          link={link}
          removeLink={removeLink}
          handleLinkChange={handleLinkChange}
          isValidUrl={isValidUrl(link.url)}
          index={i}
          key={i}
        />
      ))}
      {error?.type === USER_NOT_UPDATED && error.errors?.links && (
        <Text as="div" color="red">
          Invalid url(s)
        </Text>
      )}

      <StyledAddLinkButton onClick={addLink} />

      <br />

      <StyledActionButton
        onClick={handleSubmit}
        disabled={loadingUser || savingProfile}
        actionLoading={savingProfile}
        loadingText="Saving"
        defaultText="Save"
        autoFocus={true}
      />

      {profileSaved && (
        <Message variant="success" mt={3}>
          Profile updated
        </Message>
      )}
      {error && error.type !== PROFILE_DESCRIPTION_TOO_LONG && (
        <Message variant="error" mt={3}>
          {error.message}
        </Message>
      )}
      {/* </form> */}
    </>
  );
};

export default EditProfileModal;
