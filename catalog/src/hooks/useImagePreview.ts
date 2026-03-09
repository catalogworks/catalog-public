import { useContext, useState, useEffect } from "react";
import { UserContext } from "store";

interface User {
  picture_uri: string | null;
}

interface UserState {
  user: User;
  loading: boolean;
}

/**
 * This hook helps simplify image previewing
 * This will manage the state for an image preview and provide default state
 *
 * @param {string | null} previewSrc The initial preview source for the image
 * @return {[string | null, React.Dispatch<React.SetStateAction<string | null>>]} An array containing the image preview and the function to update the image preview
 *
 */
const useImagePreview = (
  previewSrc: string | null,
): [string | null, React.Dispatch<React.SetStateAction<string | null>>] => {
  // User reducer
  const [userState] = useContext<[UserState, unknown]>(UserContext);
  const {
    user: { picture_uri },
    loading,
  } = userState;

  const [profilePic, setProfilePic] = useState<string | null>(picture_uri);
  const [imagePreview, setImagePreview] = useState<string | null>(
    previewSrc || null,
  );

  useEffect(() => {
    if (previewSrc) setImagePreview(previewSrc);
  }, [previewSrc]);

  useEffect(() => {
    if (picture_uri) setProfilePic(picture_uri);
  }, [picture_uri]);

  useEffect(() => {
    let imageSrc: string | null;
    // If default parameter is explicitly passed in
    if (profilePic) imageSrc = profilePic;
    // Then If none, use their profile picture
    else if (!loading && picture_uri) imageSrc = picture_uri;
    // Fallback
    else imageSrc = null;

    setImagePreview(imageSrc);
  }, [profilePic, loading, picture_uri]);

  return [imagePreview, setImagePreview];
};

export default useImagePreview;
