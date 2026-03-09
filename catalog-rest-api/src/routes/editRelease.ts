import type Elysia from "elysia";
import { editReleaseQueue } from "../config/queue";
import { authenticate } from "../utils/auth/auth";
import { encryptString } from "../utils/auth/encryption";
import axios from "axios";
import { UPLOAD_SECRET_KEY } from "../config/admin";
import {
  JOB_ROUTE_RESPONSE,
  JOB_ROUTE_RESPONSE_DETAIL,
} from "../utils/jobs/jobResponse";
import { handleUploadJob } from "../utils/jobs/jobEndpoint";
import type { Collaborator } from "../types/validation/uploadJobData";
import type {
  EditReleaseJobData,
  EditTrackJobData,
} from "../workers/editReleaseWorker";
import { getReleaseInfo } from "../queries/getReleaseInfo";
import { extractBearerToken } from "../utils/auth/bearerToken";
import { transformReleaseFormJSON } from "../utils/transform/parseReleaseFormJSON";
import {
  type EditReleaseBody,
  editReleaseBodySchema,
} from "../types/bodies/editRelease";
import { handleEmptyPayoutAddressForTrack } from "../utils/transform/payoutAddress";
import { transformChainId } from "../utils/transform/transforms";
import { baseSepolia } from "viem/chains";

// REQUIRED WORKAROUND FOR IRYS DEPENDENCY UNTIL BUN IMPLEMENTS FULL BROTLI SUPPORT
axios.defaults.headers.common["Accept-Encoding"] = "gzip";

export const editReleaseRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/editRelease",
      async ({ body, set, headers, user }) => {
        const authError = authenticate({
          headers,
          set,
          artistOrLabelCheck: true,
          user,
          secret: {
            key: UPLOAD_SECRET_KEY,
            name: "upload",
          },
        });
        if (authError) {
          return {
            error: authError.error,
          };
        }

        const release = await getReleaseInfo(
          body.releaseId,
          extractBearerToken(headers.authorization as string),
        );
        if (release?.creator_id !== user.id) {
          return {
            error: "Unauthorized, user is not creator of release",
          };
        }

        const response = await handleUploadJob<EditReleaseBody>({
          authorization: headers.authorization as string,
          queue: editReleaseQueue,
          jobType: "EditRelease",
          jobName: "editRelease",
          body: body,
          user,
          constructJobData: buildEditUploadJobData,
          useDeterministicJobId: false, // allows making rollbacks to edits (where the jobId might already exist)
        });

        if (response.error) {
          const { status, message, code } = response.error;
          set.status = status;
          return {
            error: message,
            errorCode: code,
          };
        }
        return response.data;
      },
      {
        transform({ body }) {
          // the formdata contains JSON fields, so we need to parse before validation
          transformReleaseFormJSON(body);
          transformChainId({ body });
        },
        body: editReleaseBodySchema,
        response: JOB_ROUTE_RESPONSE,
        detail: {
          summary: "submit a new edit for a release",
          description:
            "submit a new edited release to be applied, creates EditRelease job and submits to queue",
          responses: JOB_ROUTE_RESPONSE_DETAIL,
        },
      },
    );

const buildEditUploadJobData = async (
  _jobId: string,
  userId: string,
  body: EditReleaseBody,
  authorization?: string,
  artist?: string,
): Promise<EditReleaseJobData> => {
  if (!artist) {
    throw new Error("Artist required");
  }
  if (!authorization) {
    throw new Error("Missing authorization header");
  }

  const bearerToken = extractBearerToken(authorization);
  const encryptedToken = encryptString(bearerToken);

  return {
    userId: userId.toLowerCase(),
    artist,
    releaseId: body.releaseId,
    title: body.title,
    releaseDate: body.releaseDate,
    publishDate: body.publishDate,
    description: body.description,
    bearerEncrypted: encryptedToken,
    artworkTxId: body.artworkTxId,
    artworkMimeType: body.artworkMimeType,
    releaseVisibility: body.releaseVisibility,
    tracks: (body.tracks as EditTrackJobData[]).map((track) =>
      handleEmptyPayoutAddressForTrack(track, userId.toLowerCase()),
    ),
    collaborators: body.collaborators as Collaborator[],
    tags: body.tags as string[],
    price: body.price,
    genre: body.genre,
    label: body.label,
    type: body.type,
    releasePayoutAddress: body.releasePayoutAddress || userId.toLowerCase(),
    isDev: body.chainId === baseSepolia.id,
  };
};
