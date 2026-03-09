import type Elysia from "elysia";
import { uploadAudioQueue } from "../config/queue";
import { authenticate } from "../utils/auth/auth";
import { encryptString } from "../utils/auth/encryption";
import { saveUploadJobFiles } from "../utils/files/fileUtils";
import type { UploadCRAudioJobData } from "../workers/uploadCRAudioWorker";
import axios from "axios";
import {
  JOB_ROUTE_RESPONSE,
  JOB_ROUTE_RESPONSE_DETAIL,
} from "../utils/jobs/jobResponse";
import { handleUploadJob } from "../utils/jobs/jobEndpoint";
import {
  type UploadCRAudioBody,
  uploadCRAudioBodySchema,
} from "../types/bodies/uploadCRAudio";
import { baseSepolia } from "viem/chains";
import { transformChainId } from "../utils/transform/transforms";

// REQUIRED WORKAROUND FOR IRYS DEPENDENCY UNTIL BUN IMPLEMENTS FULL BROTLI SUPPORT
axios.defaults.headers.common["Accept-Encoding"] = "gzip";

export const uploadCRAudioRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/uploadCRAudio",
      async ({ body, set, headers, user }) => {
        console.log(
          `uploadCRAudio initiated uuid=${(body as UploadCRAudioBody).uuid}`,
        );
        const authError = authenticate({
          headers,
          set,
          artistOrLabelCheck: true,
          user,
        });
        console.log(
          `uploadCRAudio user=${user.id} uuid=${
            (body as UploadCRAudioBody).uuid
          }`,
        );
        if (authError) {
          return {
            error: authError.error,
          };
        }
        const response = await handleUploadJob<UploadCRAudioBody>({
          authorization: headers.authorization as string,
          queue: uploadAudioQueue,
          jobType: "UploadAudio",
          jobName: "uploadCRAudio",
          body: body,
          user,
          useDeterministicJobId: true,
          constructJobData: buildCRAudioUploadJobData,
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
        body: uploadCRAudioBodySchema,
        response: JOB_ROUTE_RESPONSE,
        detail: {
          summary: "submit a new track audio for upload",
          description:
            "submit a new track audio for upload, creates upload job and submits to queue",
          responses: JOB_ROUTE_RESPONSE_DETAIL,
        },
      },
    );

const buildCRAudioUploadJobData = async (
  jobId: string,
  userId: string,
  body: UploadCRAudioBody,
  authorization?: string,
): Promise<UploadCRAudioJobData> => {
  if (!authorization) {
    throw new Error("Missing authorization header");
  }

  const paths = body.audioFile
    ? await saveUploadJobFiles(jobId, {
        audioFile: body.audioFile,
      })
    : undefined;

  console.log(
    `finished saving upload job files uuid=${body.uuid} userId=${userId}`,
  );

  const bearerToken = authorization?.split(" ")[1];
  const encryptedToken = encryptString(bearerToken);

  return {
    userId: userId.toLowerCase(),
    uuid: body.uuid,
    audioFilePath: paths?.audioFilePath as string,
    filebaseKey: body.filebaseKey,
    bearerEncrypted: encryptedToken,
    fileName: (body.audioFile ? body.audioFile.name : body.fileName) as string,
    isDev: body.chainId === baseSepolia.id,
  };
};
