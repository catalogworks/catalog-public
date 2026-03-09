// Constants
import { uploadProfileHeaderQueue } from "../config/queue";
import {
  JOB_ROUTE_RESPONSE,
  JOB_ROUTE_RESPONSE_DETAIL,
} from "../utils/jobs/jobResponse";

// Types
import type Elysia from "elysia";
import {
  type UploadProfileHeaderBody,
  uploadProfileHeaderBodySchema,
} from "../types/bodies/uploadProfileHeader";
import type { UploadProfileHeaderJobData } from "../types/validation/uploadProfileHeader";

// Utils
import { authenticate } from "../utils/auth/auth";
import { encryptString } from "../utils/auth/encryption";
import { saveUploadJobFiles } from "../utils/files/fileUtils";
import { handleUploadJob } from "../utils/jobs/jobEndpoint";

export const uploadProfileHeaderRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/uploadProfileHeader",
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

        const response = await handleUploadJob<UploadProfileHeaderBody>({
          authorization: headers.authorization as string,
          queue: uploadProfileHeaderQueue,
          jobType: "UploadProfileHeader",
          jobName: "uploadProfileHeader",
          body: body,
          user,
          useDeterministicJobId: false,
          constructJobData: buildUploadProfileHeaderJobData,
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
        body: uploadProfileHeaderBodySchema,
        response: JOB_ROUTE_RESPONSE,
        detail: {
          summary: "submit profile header image for upload",
          description:
            "submit a profile header image for upload, creates upload profile header job and submits to queue",
          responses: JOB_ROUTE_RESPONSE_DETAIL,
        },
      },
    );

const buildUploadProfileHeaderJobData = async (
  jobId: string,
  userId: string,
  body: UploadProfileHeaderBody,
  authorization?: string,
): Promise<UploadProfileHeaderJobData> => {
  if (!authorization) {
    throw new Error("Missing authorization header");
  }

  const paths = await saveUploadJobFiles(
    jobId,
    {
      imageFile: body.imageFile,
    },
    "profileHeader",
  );

  const bearerToken = authorization.split(" ")[1];
  const encryptedToken = encryptString(bearerToken);

  return {
    userId: userId.toLowerCase(),
    uuid: body.uuid,
    bearerEncrypted: encryptedToken,
    imageFilePath: paths.imageFilePath as string,
    imageFileName: body.imageFile.name,
    invitedUserId: body.invitedUserId,
  };
};
