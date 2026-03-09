import { t } from "elysia";
import type { Static } from "elysia";
import { MAX_FILE_SIZE } from "../../config/fileSize";
import { chainsSchema } from "../validation/chains";

export const uploadCRAudioBodySchema = t.Object({
  userId: t.Optional(t.String()),
  uuid: t.String(), // remove
  audioFile: t.Optional(
    t.File({
      maxSize: MAX_FILE_SIZE,
      type: "audio",
    }),
  ),
  fileName: t.Optional(t.String()),
  filebaseKey: t.Optional(t.String()),
  chainId: t.Union([t.String(), chainsSchema]),
});

export type UploadCRAudioBody = Static<typeof uploadCRAudioBodySchema>;
