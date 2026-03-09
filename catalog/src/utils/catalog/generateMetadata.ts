import {
  Catalog20220222,
  sha256FromBuffer,
  generateMetadata as generateCDKMetadata,
  JSONLike,
} from "@catalogworks/cdk-viem";
import { CATALOG_METADATA_VERSION } from "@/constants/catalog";

export const generateMetadata = ({ upload, address }) => {
  const { track_number } = upload;

  const artwork: Catalog20220222["project"]["artwork"] = {
    uri: `ipfs://${upload.ipfs_hash_artwork}`,
    mimeType: upload.artwork_mime_type,
  };
  const project: Catalog20220222["project"] = upload.project_title
    ? {
        artwork,
        title: upload.project_title,
        description: upload.project_notes || null,
      }
    : null;
  const attributes: Catalog20220222["attributes"] = {
    artist: upload.artist.name,
  };
  const inputMimeType = upload.mime_type as Catalog20220222["mimeType"];
  const metadataInput: Catalog20220222 = {
    version: CATALOG_METADATA_VERSION,
    artist: upload.artist.name,
    title: upload.title,
    duration: upload.duration,
    mimeType: inputMimeType,
    losslessAudio: `ipfs://${upload.ipfs_hash_audio}`,
    image: artwork.uri,
    name: `${upload.artist.name} - ${upload.title}`,
    external_url: `https://catalog.works/${address}/${upload.slug}`,
    animation_url: `ipfs://${upload.ipfs_hash_lossy_audio}`,
    description: upload.description,
  };
  return formatCNFTMetadata(
    metadataInput,
    project,
    attributes,
    track_number,
    CATALOG_METADATA_VERSION,
  );
};

const formatCNFTMetadata = (
  input: JSONLike,
  project: Catalog20220222["project"],
  attributes: Catalog20220222["attributes"],
  trackNumber: number,
  schemaVersion: string,
) => {
  if (project && !project.description) {
    project = {
      artwork: project.artwork,
      title: project.title,
    };
  }
  const data =
    project === null
      ? {
          ...input,
          attributes: { ...attributes },
        }
      : {
          ...input,
          project: { ...project },
          attributes: { ...attributes },
          trackNumber: trackNumber,
        };
  return generateCDKMetadata(schemaVersion, data);
};

export const getMetadataHash = (inputJsonString: string) => {
  const metadata_hash = sha256FromBuffer(Buffer.from(inputJsonString));
  if (!metadata_hash) {
    throw new Error("Could not create a SHA256 hash for metadata.");
  }
  return metadata_hash;
};
