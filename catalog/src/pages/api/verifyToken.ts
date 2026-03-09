import type { NextApiRequest, NextApiResponse } from "next";
import jwt from "jsonwebtoken";
import { parseJWTFromAuth } from "@/utils/auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405);
  }
  const token = parseJWTFromAuth(req.headers.authorization);
  try {
    jwt.verify(token, process.env.JWT_SECRET_KEY);
    return res.status(200).json({ tokenVerified: true });
  } catch (err) {
    return res.status(200).json({ tokenVerified: false });
  }
}
