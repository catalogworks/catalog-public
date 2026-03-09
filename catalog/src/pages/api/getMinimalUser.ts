import type { NextApiRequest, NextApiResponse } from "next";
import {
  USER_NOT_IN_JWT_ERR,
  JWT_NOT_FOUND_ERR,
  USER_NOT_FOUND_ERR,
} from "@/constants/errors";
import { GET_MINIMAL_USER_BY_ID } from "@/gql/queries";
import { getDecodedUserIdFromBearer } from "@/utils/auth";
import { makeGqlRequestApi } from "@/utils/api/services";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    res.status(405).send({ message: "Method not allowed" });
    return;
  }

  // Check for authorization
  const bearer = req.headers.authorization;
  if (!bearer) return res.status(401).json(JWT_NOT_FOUND_ERR);

  let userId;
  try {
    // Get user id from JWT
    userId = getDecodedUserIdFromBearer(bearer);
  } catch (error) {
    return res.status(400).json(USER_NOT_IN_JWT_ERR);
  }

  try {
    const minimalUser = await makeGqlRequestApi(
      GET_MINIMAL_USER_BY_ID,
      { id: userId },
      { bearer, role: "self" },
    )
      .then((data) => data.users_by_pk)
      .catch((err) => {
        console.error(err);
        throw new Error("hasura query failed");
      });

    if (!minimalUser) throw new Error("user not found");
    const code = minimalUser?.name ? 200 : 204;
    return res.status(code).json({ data: minimalUser });
  } catch (err) {
    console.error("Failed to find user", { err, errType: err.type });
    return res.status(500).json(USER_NOT_FOUND_ERR);
  }
}
