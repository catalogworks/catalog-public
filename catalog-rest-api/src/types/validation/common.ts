import { t } from "elysia";

export const BearerEncrypted = t.Optional(
  t.Object({
    encrypted: t.String(),
    iv: t.String(),
    authTag: t.String(),
  }),
);
