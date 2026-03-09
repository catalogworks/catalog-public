import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";
import { HASURA_HEADERS } from "../constants/queries";

interface UploadResponse {
  uploads: {
    id: string;
  }[];
}

export const checkIfContentUploaded = async (contentHash: string) => {
  const query = `
    query GetUploadByContentHash($contentHash: String!) {
        uploads(where: { content_hash: { _eq: $contentHash } }) {
          id
        }
      }
    `;

  const body = JSON.stringify({
    query: query,
    variables: { contentHash: contentHash },
  });

  try {
    const response = await fetchFromCatalogAPI<UploadResponse>({
      method: "POST",
      headers: HASURA_HEADERS,
      body: body,
    });

    const data = response.data;
    return !!data.uploads.length;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
