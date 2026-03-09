import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";

interface InsertUploadParams {
  artist_id: string;
  artist_fee: number;
  royalty_payout_address: string;
  title: string;
  description: string;
  duration: number;
  slug: string;
  short_url: string;
  ipfs_hash_audio: string;
  ipfs_hash_artwork: string;
  ipfs_hash_lossy_audio: string;
  ipfs_hash_lossy_artwork: string;
  mime_type: string;
  artwork_mime_type: string;
  content_hash: string;
  project_title?: string;
  project_notes?: string;
  track_number?: number;
  tags?: string[];
  opt_out_of_cosigns: boolean;
}

interface ArtistResponse {
  id: string;
  name: string;
  handle: string;
}

interface UploadResponse {
  insert_uploads_one: {
    id: string;
    artist: ArtistResponse;
    artist_fee: number;
    royalty_payout_address: string;
    artist_id: string;
    artwork_mime_type: string;
    content_hash: string;
    created_at: string; // Assuming ISO 8601 datetime string
    description: string;
    duration: number;
    ipfs_hash_artwork: string;
    ipfs_hash_audio: string;
    ipfs_hash_lossy_artwork: string;
    ipfs_hash_lossy_audio: string;
    mime_type: string;
    opt_out_of_cosigns: boolean;
    short_url: string;
    slug: string;
    title: string;
    updated_at: string; // Assuming ISO 8601 datetime string
    project_title?: string;
    project_notes?: string;
    track_number?: number;
    tags?: string[];
  };
}

export const insertUpload = async (
  input: InsertUploadParams,
  bearerToken: string,
) => {
  const query = `
    mutation CreateUpload($upload: uploads_insert_input!) {
        insert_uploads_one(object: $upload) {
          id
          artist {
            id
            name
            handle
          }
          artist_fee
          royalty_payout_address
          artist_id
          artwork_mime_type
          content_hash
          created_at
          description
          duration
          ipfs_hash_artwork
          ipfs_hash_audio
          ipfs_hash_lossy_artwork
          ipfs_hash_lossy_audio
          mime_type
          opt_out_of_cosigns
          short_url
          slug
          title
          updated_at
          project_title
          project_notes
          track_number
          tags
        }
      }
    `;

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${bearerToken}`,
  };

  const body = JSON.stringify({
    query: query,
    variables: { upload: input },
  });

  try {
    const response = await fetchFromCatalogAPI<UploadResponse>({
      method: "POST",
      headers: headers,
      body: body,
    });

    console.log("upload insert", response);

    return response.data.insert_uploads_one;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
