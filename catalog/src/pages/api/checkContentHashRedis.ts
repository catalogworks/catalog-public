import type { NextApiRequest, NextApiResponse } from "next";
import { redisClient } from "utils/api/redis";
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (!req.query.hash) {
    return res.status(400).json({ error: "hash is required" });
  }
  const hash = encodeURI(req.query.hash as string);
  try {
    const operation = await redisClient.sismember("hashes", hash);
    return res.status(200).json({ result: operation });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
