// Utils
import { captureException } from "@sentry/nextjs";
import { uploadFileAPI } from "@/utils/api/filebase";
import { getDecodedUserIdFromBearer } from "@/utils/auth";

// Types
import type { NextApiRequest, NextApiResponse } from "next";

type Data = {
  hash?: string;
  error?: object | string;
};

const handler = async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  try {
    const bearer = req.headers.authorization;
    if (!bearer) {
      return res.status(401).json({ error: "JWT not found." });
    }
    const userId = getDecodedUserIdFromBearer(bearer);
    if (!userId) {
      return res.status(400).json({ error: "user not in JWT" });
    }
    const { path, metadata } = req.body;
    const { hash } = await uploadFileAPI(
      JSON.stringify(metadata),
      path,
      "application/json",
    );

    res.status(200).json({ hash });
  } catch (err) {
    captureException(err);
    res.status(500).json({ error: err });
  }
};

export default handler;
