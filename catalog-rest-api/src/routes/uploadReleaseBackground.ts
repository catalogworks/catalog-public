// Constants
import { uploadReleaseBackgroundQueue } from "../config/queue";
import {
  JOB_ROUTE_RESPONSE,
  JOB_ROUTE_RESPONSE_DETAIL,
} from "../utils/jobs/jobResponse";

// Types
import type Elysia from "elysia";
import {
  type UploadReleaseBackgroundBody,
  uploadReleaseBackgroundBodySchema,
} from "../types/bodies/uploadReleaseBackground";
import type { UploadReleaseBackgroundJobData } from "../types/validation/uploadReleaseBackground";

// Utils
import { authenticate } from "../utils/auth/auth";
import { encryptString } from "../utils/auth/encryption";
import { saveUploadJobFiles } from "../utils/files/fileUtils";
import { handleUploadJob } from "../utils/jobs/jobEndpoint";

export const uploadReleaseBackgroundRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/uploadReleaseBackground",
      async ({ body, set, headers, user }) => {
        const authError = authenticate({
          headers,
          set,
          artistOrLabelCheck: false,
          user,
        });

        if (authError) {
          return {
            error: authError.error,
          };
        }

        const response = await handleUploadJob<UploadReleaseBackgroundBody>({
          authorization: headers.authorization as string,
          queue: uploadReleaseBackgroundQueue,
          jobType: "UploadReleaseBackground",
          jobName: "uploadReleaseBackground",
          body: body as UploadReleaseBackgroundBody,
          user,
          useDeterministicJobId: false,
          constructJobData: buildUploadReleaseBackgroundJobData,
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
        body: uploadReleaseBackgroundBodySchema,
        response: JOB_ROUTE_RESPONSE,
        detail: {
          summary: "submit release background image for upload",
          description:
            "submit a release background image for upload, creates upload release background job and submits to queue",
          responses: JOB_ROUTE_RESPONSE_DETAIL,
        },
      },
    );

const buildUploadReleaseBackgroundJobData = async (
  jobId: string,
  userId: string,
  body: UploadReleaseBackgroundBody,
  authorization?: string,
): Promise<UploadReleaseBackgroundJobData> => {
  if (!authorization) {
    throw new Error("Missing authorization header");
  }

  const paths = await saveUploadJobFiles(
    jobId,
    {
      imageFile: body.imageFile,
    },
    "releaseBackground",
  );

  const bearerToken = authorization.split(" ")[1];
  const encryptedToken = encryptString(bearerToken);

  return {
    userId: userId.toLowerCase(),
    uuid: body.uuid,
    releaseId: body.releaseId,
    bearerEncrypted: encryptedToken,
    imageFilePath: paths.imageFilePath as string,
    imageFileName: body.imageFile.name,
  };
};
