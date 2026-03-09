import {
  IMAGE_NOT_SQUARE_ERR,
  IMAGE_TOO_LARGE_ERR,
  IMG_TOO_SMALL_ERR,
  UNSUPPORTED_IMAGE_FORMAT_ERR,
} from "@/constants/errors";
import { SUPPORTED_IMAGE_FORMATS } from "@/constants/playlist";
import { isFileTooLarge } from "./upload";

export function updateImage(
  e: any,
  options: {
    maxFileSize: number; // MB
    minImgWidth: number; // pixels
    mustBeSquare: boolean;
  },
  setImageFile: (file: any) => void,
  setImagePreview: (preview: string) => void,
  setImageError: (err: any) => void,
) {
  const { maxFileSize, minImgWidth, mustBeSquare } = options;

  const imgFile = e.target.files[0];
  if (!imgFile) return; // ? setImageError(NO_IMAGE_FILE)

  if (!SUPPORTED_IMAGE_FORMATS.includes(imgFile.type) || !imgFile.type) {
    return setImageError(UNSUPPORTED_IMAGE_FORMAT_ERR);
  } else if (isFileTooLarge(imgFile.size, maxFileSize)) {
    return setImageError(IMAGE_TOO_LARGE_ERR(maxFileSize));
  }

  const previewUrl = URL.createObjectURL(imgFile);

  const img = new Image();
  img.src = previewUrl;

  img.onload = () => {
    setImagePreview(previewUrl);
    setImageFile(imgFile);

    const { naturalWidth: width, naturalHeight: height } = img;

    if (mustBeSquare && width !== height) {
      return setImageError(IMAGE_NOT_SQUARE_ERR(width, height));
    } else if (minImgWidth && width < minImgWidth) {
      return setImageError(IMG_TOO_SMALL_ERR(minImgWidth));
    }

    setImageError(null);
  };
}
