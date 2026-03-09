import type Elysia from "elysia";
import { t } from "elysia";
import { MAX_FILE_SIZE } from "../config/fileSize";
import { authenticate } from "../utils/auth/auth";
import { pinImageFileToIPFSServices } from "../utils/upload/ipfs";

interface UploadImageFileBody {
  path: string;
  file: File;
}

export const uploadImageFileRoute = (app: Elysia) =>
  app
    .derive(() => ({ user: {} as { id: string } }))
    .post(
      "/uploadImageFile",
      async ({ body, set, user }) => {
        try {
          const { path, file } = body as UploadImageFileBody;

          if (!user.id) {
            set.status = 401;
            return { error: "Unauthorized, invalid token" };
          }

          const regexCheck = new RegExp(user.id, "i");
          if (regexCheck.test(path)) {
            const fileBufferArray = Buffer.from(await file.arrayBuffer());
            const fileBuffer = Buffer.from(fileBufferArray);
            const uploadRes = await pinImageFileToIPFSServices(
              fileBuffer,
              path,
            );
            set.status = 200;
            return uploadRes;
          }
          set.status = 500;
          return { error: "invalid input path for user id" };
        } catch (error) {
          console.error(error);
          set.status = 500;
          return { error: "file upload failed" };
        }
      },
      {
        beforeHandle({ headers, set, user }) {
          return authenticate({
            headers: headers,
            set: set,
            user: user,
            artistOrLabelCheck: false,
          });
        },

        body: t.Object({
          path: t.String(),
          file: t.File({ maxSize: MAX_FILE_SIZE, type: "image" }),
        }),
        response: { 401: t.Object({ error: t.String() }) },
        detail: {
          summary: "Upload an image file to IPFS",
          description:
            "Upload an image file to IPFS, returns the CID of the uploaded file",
          responses: {
            200: {
              description: "Success",
              content: t.Object({
                filebaseResponse: t.Object({
                  cid: t.String(),
                  url: t.String(),
                }),
              }),
            },
            500: {
              description: "Internal Server Error",
              content: t.Object({ error: t.String() }),
            },
          },
        },
      },
    );
