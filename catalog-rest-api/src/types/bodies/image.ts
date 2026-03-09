import { t } from "elysia";
import type { Static } from "elysia";
import { MAX_FILE_SIZE } from "../../config/fileSize";
import { chainsSchema } from "../validation/chains";

export const uploadImageBodySchema = t.Object({
  uuid: t.String(),
  imageFile: t.File({
    maxSize: MAX_FILE_SIZE,
    type: "image",
  }),
  chainId: t.Union([t.String(), chainsSchema]),
});

export type UploadImageBody = Static<typeof uploadImageBodySchema>;
