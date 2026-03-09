import {
  USER_NOT_IN_JWT_ERR,
  USER_NOT_UPDATED_ERR,
  USER_PROOF_FAILURE,
} from "@/constants/errors";
import { GET_USER_PROOF_BY_ID } from "@/gql/queries";
import { GetUserProofByIdQuery } from "@/types/__generated__/hasura/types";
import { makeGqlRequestApi } from "@/utils/api/services";
import { getDecodedUserIdFromBearer } from "@/utils/auth";
import type { NextApiRequest, NextApiResponse } from "next";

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
  if (!bearer) return res.status(401).json(USER_NOT_UPDATED_ERR);

  // Get user ID from jwt
  const userId = getDecodedUserIdFromBearer(bearer);
  if (!userId) return res.status(400).json(USER_NOT_IN_JWT_ERR);

  try {
    const proof = await getUserProof(userId);
    const code = proof?.proof?.length === 0 ? 204 : 200;
    return res.status(code).json({ data: proof });
  } catch (err) {
    console.error("Failed to update user proof", { err, errType: err.type });
    // Else throw generic error
    return res.status(500).json(USER_PROOF_FAILURE);
  }
}

const getUserProof = async (id: string) => {
  const res: GetUserProofByIdQuery = await makeGqlRequestApi(
    GET_USER_PROOF_BY_ID,
    { id },
    { isAdmin: true },
  );
  const proof = (res.users_by_pk?.proof || []) as `0x${string}`[];
  return { proof };
};
