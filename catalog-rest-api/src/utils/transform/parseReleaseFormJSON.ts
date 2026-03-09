// Types

import type { EditReleaseBody } from "../../types/bodies/editRelease";
import type { UploadReleaseBody } from "../../types/bodies/uploadRelease";

/**
 * Parses all JSON fields in a release body to conform to the schema
 * @param {UploadReleaseBody | EditReleaseBody} body - release body to be transformed
 */
export const transformReleaseFormJSON = (
  body: UploadReleaseBody | EditReleaseBody,
) => {
  if (body.tags) {
    body.tags = JSON.parse(body.tags as string);
  }
  if (body.tracks) {
    body.tracks = JSON.parse(body.tracks as string);
  }
  if (body.collaborators) {
    body.collaborators = JSON.parse(body.collaborators as string);
  }
  if (typeof body.price === "string") {
    body.price = Number.parseFloat(body.price);
  }
};
