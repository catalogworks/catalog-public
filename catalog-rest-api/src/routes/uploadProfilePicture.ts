// Constants
import { uploadProfilePictureQueue } from "../config/queue";
import {
  JOB_ROUTE_RESPONSE,
  JOB_ROUTE_RESPONSE_DETAIL,
} from "../utils/jobs/jobResponse";

// Types
import type Elysia from "elysia";
import {
  type UploadProfilePictureBody,
  uploadProfilePictureBodySchema,
} from "../types/bodies/uploadProfilePicture";
import type { UploadProfilePictureJobData } from "../types/validation/uploadProfilePicture";

// Utils
import axios from "axios";
import { authenticate } from "../utils/auth/auth";
import { encryptString } from "../utils/auth/encryption";
import { saveUploadJobFiles } from "../utils/files/fileUtils";
import { handleUploadJob } from "../utils/jobs/jobEndpoint";

// REQUIRED WORKAROUND FOR IRYS DEPENDENCY UNTIL BUN IMPLEMENTS FULL BROTLI SUPPORT
axios.defaults.headers.common["Accept-Encoding"] = "gzip";

export const uploadProfilePictureRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/uploadProfilePicture",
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
        const response = await handleUploadJob<UploadProfilePictureBody>({
          authorization: headers.authorization as string,
          queue: uploadProfilePictureQueue,
          jobType: "UploadProfilePicture",
          jobName: "uploadProfilePicture",
          body: body,
          user,
          useDeterministicJobId: false,
          constructJobData: buildUploadProfilePictureJobData,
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
        body: uploadProfilePictureBodySchema,
        response: JOB_ROUTE_RESPONSE,
        detail: {
          summary: "submit profile picture for upload ",
          description:
            "submit a profile picture for upload, creates upload profile picture job and submits to queue",
          responses: JOB_ROUTE_RESPONSE_DETAIL,
        },
      },
    );

const buildUploadProfilePictureJobData = async (
  jobId: string,
  userId: string,
  body: UploadProfilePictureBody,
  authorization?: string,
): Promise<UploadProfilePictureJobData> => {
  if (!authorization) {
    throw new Error("Missing authorization header");
  }

  const paths = await saveUploadJobFiles(jobId, {
    imageFile: body.imageFile,
  });

  const bearerToken = authorization.split(" ")[1];
  const encryptedToken = encryptString(bearerToken);

  return {
    userId: userId.toLowerCase(),
    uuid: body.uuid,
    invitedUserId: body.invitedUserId,
    bearerEncrypted: encryptedToken,
    imageFilePath: paths.imageFilePath as string,
    imageFileName: body.imageFile.name,
  };
};
