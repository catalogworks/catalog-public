import { useState } from "react";
import { updateImage } from "utils/images";

// * maxFileSize: MB
// * maxWidth: pixels
export const useImageInput = (
  maxFileSize: number,
  minImgWidth: number,
  mustBeSquare: boolean,
) => {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError, setImageError] = useState(null);

  const onImageFileChange = (e: any) => {
    updateImage(
      e,
      {
        maxFileSize,
        minImgWidth,
        mustBeSquare,
      },
      setImageFile,
      setImagePreview,
      setImageError,
    );
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageError(null);
  };

  return {
    imageFile,
    imagePreview,
    imageError,
    onImageFileChange,
    removeImage,
  };
};
