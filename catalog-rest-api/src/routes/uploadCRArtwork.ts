import type Elysia from "elysia";
import { uploadArtworkQueue } from "../config/queue";
import { authenticate } from "../utils/auth/auth";
import { saveUploadJobFiles } from "../utils/files/fileUtils";
import axios from "axios";
import type { UploadCRArtworkJobData } from "../workers/uploadCRArtworkWorker";
import {
  JOB_ROUTE_RESPONSE,
  JOB_ROUTE_RESPONSE_DETAIL,
} from "../utils/jobs/jobResponse";
import { handleUploadJob } from "../utils/jobs/jobEndpoint";
import {
  type UploadCRArtworkBody,
  uploadCRArtworkBodySchema,
} from "../types/bodies/uploadCRArtwork";
import { baseSepolia } from "viem/chains";
import { transformChainId } from "../utils/transform/transforms";

// REQUIRED WORKAROUND FOR IRYS DEPENDENCY UNTIL BUN IMPLEMENTS FULL BROTLI SUPPORT
axios.defaults.headers.common["Accept-Encoding"] = "gzip";

export const uploadCRArtworkRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/uploadCRArtwork",
      async ({ body, set, headers, user }) => {
        const authError = authenticate({
          headers,
          set,
          artistOrLabelCheck: true,
          user,
        });
        if (authError) {
          return {
            error: authError.error,
          };
        }
        const response = await handleUploadJob<UploadCRArtworkBody>({
          authorization: headers.authorization as string,
          queue: uploadArtworkQueue,
          jobType: "UploadArtwork",
          jobName: "uploadCRArtwork",
          body: body,
          user,
          useDeterministicJobId: true,
          constructJobData: buildCRArtworkUploadJobData,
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
        transform: transformChainId,
        body: uploadCRArtworkBodySchema,
        response: JOB_ROUTE_RESPONSE,
        detail: {
          summary: "submit cover artwork for upload ",
          description:
            "submit a new artwork for upload, creates upload job and submits to queue",
          responses: JOB_ROUTE_RESPONSE_DETAIL,
        },
      },
    );

const buildCRArtworkUploadJobData = async (
  jobId: string,
  userId: string,
  body: UploadCRArtworkBody,
): Promise<UploadCRArtworkJobData> => {
  const paths = await saveUploadJobFiles(jobId, {
    imageFile: body.imageFile,
  });

  return {
    userId: userId.toLowerCase(),
    uuid: body.uuid,
    imageFilePath: paths.imageFilePath as string,
    imageFileName: body.imageFile.name,
    isDev: body.chainId === baseSepolia.id,
  };
};
