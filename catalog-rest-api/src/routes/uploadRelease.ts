import type Elysia from "elysia";
import { uploadReleaseQueue } from "../config/queue";
import { authenticate } from "../utils/auth/auth";
import { encryptString } from "../utils/auth/encryption";
import type {
  TrackJobData,
  UploadReleaseJobData,
} from "../workers/uploadReleaseWorker";
import axios from "axios";
import { UPLOAD_SECRET_KEY } from "../config/admin";
import {
  JOB_ROUTE_RESPONSE,
  JOB_ROUTE_RESPONSE_DETAIL,
} from "../utils/jobs/jobResponse";
import { handleUploadJob } from "../utils/jobs/jobEndpoint";
import { transformReleaseFormJSON } from "../utils/transform/parseReleaseFormJSON";
import {
  type UploadReleaseBody,
  uploadReleaseBodySchema,
} from "../types/bodies/uploadRelease";
import type { Collaborator } from "../types/validation/uploadJobData";
import { handleEmptyPayoutAddressForTrack } from "../utils/transform/payoutAddress";
import { transformChainId } from "../utils/transform/transforms";
import { baseSepolia } from "viem/chains";

// REQUIRED WORKAROUND FOR IRYS DEPENDENCY UNTIL BUN IMPLEMENTS FULL BROTLI SUPPORT
axios.defaults.headers.common["Accept-Encoding"] = "gzip";

export const uploadReleaseRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/uploadRelease",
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

        const response = await handleUploadJob<UploadReleaseBody>({
          authorization: headers.authorization as string,
          queue: uploadReleaseQueue,
          jobType: "UploadRelease",
          jobName: "uploadRelease",
          body: body,
          user,
          constructJobData: buildReleaseUploadJobData,
          useDeterministicJobId: false,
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
        body: uploadReleaseBodySchema,
        response: JOB_ROUTE_RESPONSE,
        detail: {
          summary: "submit a new release to be saved",
          description:
            "submit a new release to be saved, creates UploadRelease job and submits to queue",
          responses: JOB_ROUTE_RESPONSE_DETAIL,
        },
      },
    );

const buildReleaseUploadJobData = async (
  _jobId: string,
  userId: string,
  body: UploadReleaseBody,
  authorization?: string,
  artist?: string,
): Promise<UploadReleaseJobData> => {
  if (!artist) {
    throw new Error("Artist required");
  }
  if (!authorization) {
    throw new Error("Missing authorization header");
  }

  const bearerToken = authorization.split(" ")[1];
  const encryptedToken = encryptString(bearerToken);

  return {
    userId: userId.toLowerCase(),
    artist,
    title: body.title,
    releaseDate: body.releaseDate,
    publishDate: body.publishDate,
    description: body.description,
    bearerEncrypted: encryptedToken,
    artworkTxId: body.artworkTxId,
    artworkMimeType: body.artworkMimeType,
    isDev: body.chainId === baseSepolia.id,
    releaseVisibility: body.releaseVisibility,
    tracks: (body.tracks as TrackJobData[]).map((track) =>
      handleEmptyPayoutAddressForTrack(track, userId.toLowerCase()),
    ),
    collaborators: body.collaborators as Collaborator[],
    tags: body.tags as string[],
    price: body.price,
    genre: body.genre,
    label: body.label,
    type: body.type,
    releasePayoutAddress: body.releasePayoutAddress || userId.toLowerCase(),
  };
};
