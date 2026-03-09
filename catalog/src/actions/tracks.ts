// Utils
import { captureException } from "@sentry/react";
import { constructMetadataPath } from "@/utils/upload";
import {
  makeGqlRequest,
  getRemoteAPIURL,
  makeRequest,
  makeAxiosRequest,
} from "@/utils/services";

// GQL
import { GET_UPLOAD_BY_ID } from "@/gql/queries";
import { DELETE_UPLOAD } from "@/gql/mutations";

// Constants
import { UPLOAD_METADATA_ERR } from "@/constants/errors";

// Types
import type { Catalog20220222 } from "@catalogworks/cdk-viem";

export const uploadMetadataToFilebase = async (
  metadata: Catalog20220222,
  userId: string,
  slug: string,
  title: string,
) => {
  const path = constructMetadataPath(userId, slug);
  try {
    let filebaseMetadata = await makeRequest({
      url: "/api/uploadMetadataToFilebase",
      method: "POST",
      payload: {
        path,
        metadata,
      },
    });
    // patch for fleek bug that adds "" to hash strings
    if (filebaseMetadata.hash.charAt(0) === '"')
      filebaseMetadata = {
        ...filebaseMetadata,
        hash: filebaseMetadata.hash.replace(/^"(.*)"$/, "$1"),
      };
    return filebaseMetadata;
  } catch (err) {
    console.error(`${UPLOAD_METADATA_ERR.type} `, err);
    captureException(err);
    throw UPLOAD_METADATA_ERR;
  }
};

export const checkAudioUpload = async (payload, setUploadProgress) => {
  try {
    const url = getRemoteAPIURL("/api/v2/checkAudio");
    const result = (
      await makeAxiosRequest(url, {
        method: "POST",
        payload,
        onUploadProgress: (percent) => setUploadProgress(percent),
      })
    ).data;

    if (result.error) {
      throw new Error(result.error);
    }
    const { minted, uploaded } = result;

    return { minted, uploaded };
  } catch (e) {
    console.error(e);
    throw e.message;
  }
};

export const checkAudioUploadChunked = async (
  payload: FormData,
  setUploadProgress,
) => {
  try {
    const url = getRemoteAPIURL("/api/v2/checkAudio/chunked");
    const files = payload.getAll("audioFile");
    const file = files[0] as File;
    const fileSize = file.size;
    const chunkSize = 1024 * 1024 * 10; // 10MB

    const totalChunks = Math.ceil(fileSize / chunkSize);

    let finalResult = { minted: false, uploaded: false };

    for (let i = 0; i < totalChunks; i++) {
      const chunk = file.slice(i * chunkSize, (i + 1) * chunkSize);
      const formData = new FormData();
      formData.append("chunk", chunk);
      formData.append("fileName", file.name);
      formData.append("chunkIndex", i.toString());
      formData.append("totalChunks", totalChunks.toString());
      formData.append("mimeType", file.type);

      let uploadAttemptSuccess = false;
      let attemptCount = 0;
      const maxAttempts = 3; // 3 attempts to upload each chunk

      while (!uploadAttemptSuccess && attemptCount < maxAttempts) {
        attemptCount++;
        const response = await makeAxiosRequest(url, {
          method: "POST",
          payload: formData,
          onUploadProgress: (percent) =>
            setUploadProgress(
              Math.round((i / totalChunks) * 100 + percent / totalChunks),
            ),
        });

        const result = response.data;

        if (result.error) {
          console.warn(
            `Attempt ${attemptCount}: Failed to upload chunk ${i}. Error: ${result.error}`,
          );
          if (attemptCount === maxAttempts) {
            throw new Error(
              `Failed to upload chunk ${i} after ${maxAttempts} attempts`,
            );
          }
        } else {
          uploadAttemptSuccess = true;
          if (result.isComplete) {
            finalResult = { minted: result.minted, uploaded: result.uploaded };
            break;
          }
        }
      }
    }
    return finalResult;
  } catch (e) {
    console.error(e);
    throw e.message;
  }
};

export const uploadTrack = async (payload, setUploadProgress) => {
  try {
    const url = getRemoteAPIURL("/api/v2/uploadTrack");

    const request = await makeAxiosRequest(url, {
      method: "POST",
      payload,
      onUploadProgress: (percent) => setUploadProgress(percent),
    });

    const uploadedTrack = request.data;
    console.log(uploadedTrack);
    return uploadedTrack;
  } catch (err) {
    captureException(err);
    throw err;
  }
};

export const uploadTrackChunked = async (payload, setUploadProgress) => {
  try {
    const url = getRemoteAPIURL("/api/v2/uploadTrack/chunked/");
    const audioFile = payload.get("audioFile");
    const imageFile = payload.get("imageFile");
    const chunkSize = 1024 * 1024 * 10; // 10MB

    // prepare constants for iteration
    const totalAudioChunks = Math.ceil(audioFile.size / chunkSize);
    const totalImageChunks = Math.ceil(imageFile.size / chunkSize);
    const maxChunks = Math.max(totalAudioChunks, totalImageChunks);

    // initialize result object
    const finalResult = { jobId: undefined };

    // iterate for the maximum number of chunks between the two files
    for (let i = 0; i < maxChunks; i++) {
      const formData = new FormData();

      // include full formData except for audioFile and imageFile
      for (const entry of payload.entries()) {
        const [key, value] = entry;
        if (!["audioFile", "imageFile"].includes(key)) {
          formData.append(key, value);
        }
      }

      // append audio file chunk or indicate completion
      if (i < totalAudioChunks) {
        const chunk = audioFile.slice(i * chunkSize, (i + 1) * chunkSize);
        formData.append("audioFileChunk", chunk, audioFile.name);
      } else {
        // append a placeholder for no more audio chunks
        formData.append("audioFileChunk", new Blob(), "");
      }
      formData.append("audioFileName", audioFile.name);
      formData.append("audioFileChunkIndex", String(i));
      formData.append("audioFileTotalChunks", String(totalAudioChunks));
      formData.append("audioFileMimeType", audioFile.type);

      // append image file chunk or indicate completion
      if (i < totalImageChunks) {
        const chunk = imageFile.slice(i * chunkSize, (i + 1) * chunkSize);
        formData.append("imageFileChunk", chunk, imageFile.name);
      } else {
        // append a placeholder for no more image chunks
        formData.append("imageFileChunk", new Blob(), "");
      }
      formData.append("imageFileName", imageFile.name);
      formData.append("imageFileChunkIndex", String(i));
      formData.append("imageFileTotalChunks", String(totalImageChunks));
      formData.append("imageFileMimeType", imageFile.type);

      // handle upload with retry logic
      let attemptCount = 0;
      const maxAttempts = 3;
      let uploadSuccessful = false;

      while (!uploadSuccessful && attemptCount < maxAttempts) {
        attemptCount++;
        try {
          const response = await makeAxiosRequest(url, {
            method: "POST",
            payload: formData,
            onUploadProgress: (progressEvent) => {
              const progress = Math.round(((i + 1) / maxChunks) * 100);
              setUploadProgress(progress);
              return progress;
            },
          });

          const result = response.data;

          if (result.jobId) {
            finalResult.jobId = result.jobId;
            if (result.audioFileComplete && result.imageFileComplete) {
              return finalResult;
            }
          }
          uploadSuccessful = true; // exit if done
        } catch (error) {
          console.error(`Upload attempt ${attemptCount} failed:`, error);
          if (attemptCount >= maxAttempts) {
            throw new Error(`Failed to upload after ${maxAttempts} attempts.`);
          }
        }
      }
    }

    return finalResult;
  } catch (error) {
    console.error("Error during the chunked upload process:", error);
    throw error;
  }
};

export const deleteUpload = async (uploadId: string) => {
  const { delete_uploads_by_pk } = await makeGqlRequest(DELETE_UPLOAD, {
    uploadId,
  });
  return true;
};

export const getUploadById = async (uploadId: string) => {
  const { uploads_by_pk } = await makeGqlRequest(GET_UPLOAD_BY_ID, {
    uploadId,
  });
  return uploads_by_pk;
};

export const findUploadsThatHaveTriedToBeMinted = (
  uploads = [],
  unmintedTracks = [],
) => {
  const found = [];
  for (let i = 0; i < uploads.length; i++) {
    for (let j = 0; j < unmintedTracks.length; j++) {
      const upload = uploads[i];
      const unmintedTrack = unmintedTracks[j];
      if (upload.content_hash === unmintedTrack.nft_content_hash) {
        // we found an upload who has a track with no nft_id
        found.push([upload.content_hash, unmintedTrack]);
      }
    }
  }
  return found;
};

export const getPendingUploadJobs = async (userId: string) => {
  const url = getRemoteAPIURL(
    `/api/v2/uploadJobsForUser/active-pending/${userId.toLowerCase()}`,
  );
  const { data } = await makeAxiosRequest(url, { method: "GET" });
  console.log(data);
  return data;
};

export const getPendingUploadJobProgressStream = (jobId: string) => {
  const url = getRemoteAPIURL(`/api/v2/uploadJobProgressStream/${jobId}`);
  const eventSource = new EventSource(url, {});
  return eventSource;
};
