import {
  CREATE_TRACK_FAILURE,
  JWT_NOT_FOUND_ERR,
  USER_NOT_IN_JWT_ERR,
} from "@/constants/errors";
import { CREATE_TRACK_DELETE_UPLOAD } from "@/gql/mutations";
import type { NextApiRequest, NextApiResponse } from "next";
import { CreateTrackDeleteUploadMutationVariables } from "@/types/__generated__/hasura/types";
import { makeGqlRequestApi } from "@/utils/api/services";
import { getDecodedUserIdFromBearer } from "@/utils/auth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    res.status(405).send({ message: "Method not allowed" });
    return;
  }

  // Check for authorization
  const bearer = req.headers.authorization;
  if (!bearer) return res.status(401).json(JWT_NOT_FOUND_ERR);

  // Get user ID from jwt
  const userId = getDecodedUserIdFromBearer(bearer);
  if (!userId) return res.status(400).json(USER_NOT_IN_JWT_ERR);

  // TODO - validate user auth  - user can only update their own row
  try {
    const response = await insertNewTrack(req.body);
    return res.status(201).json(response);
  } catch (err) {
    console.error("Failed to create new track", { err, errType: err.type });
    // Else throw generic error
    return res.status(500).json(CREATE_TRACK_FAILURE);
  }
}

const insertNewTrack = async (
  track: CreateTrackDeleteUploadMutationVariables,
) => {
  return await makeGqlRequestApi(
    CREATE_TRACK_DELETE_UPLOAD,
    { ...track },
    { isAdmin: true },
  );
};
