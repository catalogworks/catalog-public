import { createDefaultStore } from "../src/utils/slug/constructShortURLs";
import { generatePrivateURL } from "../src/utils/slug/constructShortURLs";
import { makeGqlRequest } from "../src/utils/makeGqlRequest";
import type { Address } from "viem";

export interface ReleaseResponse {
  releases: {
    title: string;
    id: string;
    short_url: string;
    creator_id: Address;
  }[];
}

/**
 * Fetches detailed release information for correction
 * @param releaseId ID of the release to be corrected
 * @returns Release information or undefined if not found
 */
export const getReleasesToFix = async () => {
  const query = `
    query GetReleasesWithoutPrivateUrl {
      releases(where: {private_url: {_is_null: true}}) {
         id
         title
         short_url
         creator_id
      }
    }
  `;

  const data: ReleaseResponse = await makeGqlRequest(
    query,
    {},
    { isAdmin: true },
  );

  return data?.releases;
};

export const updateReleaseProfileURL = async (
  releaseId: string,
  privateURL: string,
) => {
  const mutation = `
    mutation UpdateRelease($releaseId: uuid!, $privateURL: String!) {
        update_releases(where: { id: { _eq: $releaseId } }, _set: { private_url: $privateURL}) {
            affected_rows
        }
    }
`;

  return await makeGqlRequest(
    mutation,
    { releaseId, privateURL },
    { isAdmin: true },
  );
};
export const backfill = async () => {
  const releases = await getReleasesToFix();

  for (const release of releases) {
    try {
      const private_url = await generatePrivateURL(
        release.short_url,
        release.creator_id,
        createDefaultStore(),
        new Set(),
      );

      console.log("title=%s private_url=%s", release.title, private_url);
      await updateReleaseProfileURL(release.id, private_url);
    } catch (e) {
      console.log("ERROR PROCESSING RELEASE=", release);
    }
  }
};

backfill();
