import type { NextApiRequest, NextApiResponse } from "next";
import { makeGqlRequestApi } from "utils/api/services";
import { GetAllArtistsOnAllowlistDocument } from "@/types/__generated__/hasura/types";
import * as Sentry from "@sentry/nextjs";

const getArtistsWithProofs = async (): Promise<number> => {
  console.log("fetching all artists with proofs.");
  const request = await makeGqlRequestApi(
    GetAllArtistsOnAllowlistDocument,
    {},
    { isAdmin: true },
  );
  const formatted: [] = request.catalog_users.map((artist: { id: string }) => {
    return artist.id;
  });
  console.log(
    `success, got ${formatted.length} artists with proofs from db ✅ `,
  );
  return formatted.length;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const allowlistCount: number = await getArtistsWithProofs();
    res.status(200).json({ allowlistCount });
  } catch (error) {
    console.error(error);
    Sentry.captureException(error);
    res.status(500).json({ error: error.message });
  }
}
