// Utils
import Joi, { type Schema, type ValidationError } from "joi";
import jwt from "jsonwebtoken";
import { type Address, createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import type { NextApiRequest, NextApiResponse } from "next";
import { getUserByIdWithBearer } from "@/utils/api/user";
import joiErrorTransformer from "@/utils/api/joiErrorTransformer";

// Constants
import { UNSIGNED_MSG } from "@/constants/web3/web3";
import {
  INVALID_MESSAGE_ERR,
  LOGIN_FAILED_ERR,
  SIGNER_MISMATCH_ERR,
  USER_NOT_FOUND_ERR,
} from "@/constants/errors";

interface LoginInput {
  address: string;
  signature: string;
  rawMessage: string;
}

interface User {
  id: string;
}

const validateLoginInput = (loginData: LoginInput) => {
  const schema: Schema = Joi.object({
    address: Joi.string().alphanum().length(42).required(),
    signature: Joi.string()
      .min(5)
      .max(255) // todo - enforce signature length (132?)
      .required(),
    rawMessage: Joi.string().min(5).required(), // todo validate rawMessage
  });
  return schema.validate(loginData, { abortEarly: false });
};

const publicClient = createPublicClient({
  chain: mainnet,
  transport: http(
    `https://mainnet.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
  ),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "POST") {
    // Validate input
    const {
      error,
      errors,
    }: { error?: ValidationError; errors?: ValidationError } =
      validateLoginInput(req.body);
    if (errors)
      return res
        .status(404)
        .json(joiErrorTransformer(errors, LOGIN_FAILED_ERR));
    if (error)
      return res.status(404).json(joiErrorTransformer(error, LOGIN_FAILED_ERR));

    const { address, signature, rawMessage }: LoginInput = req.body;

    // Make sure the rawMessage used the right template
    if (rawMessage.indexOf(UNSIGNED_MSG) !== 0)
      return res.status(401).json(INVALID_MESSAGE_ERR);

    // Validate that the signature is valid
    const isValidSignature = await publicClient.verifyMessage({
      address: address as Address,
      message: rawMessage,
      signature: signature as `0x${string}`,
    });

    if (!isValidSignature) return res.status(401).json(SIGNER_MISMATCH_ERR);

    // temp jwt for using `self` role to retrieve user object w/ email
    const tempToken: string = jwt.sign(
      {
        userId: address,
        "https://hasura.io/jwt/claims": {
          "x-hasura-user-id": address,
          "x-hasura-default-role": "self",
          "x-hasura-allowed-roles": ["user", "self"],
        },
      },
      process.env.JWT_SECRET_KEY as string,
    );

    const user: User | undefined = await getUserByIdWithBearer(address, {
      minimal: true,
      bearer: `Bearer ${tempToken}`,
    });
    if (!user) return res.status(400).json(USER_NOT_FOUND_ERR);

    // Return token with user info
    const token: string = jwt.sign(
      {
        user,
        userId: user.id,
        "https://hasura.io/jwt/claims": {
          "x-hasura-user-id": user.id,
          "x-hasura-default-role": "user",
          "x-hasura-allowed-roles": ["user", "self"],
        },
      },
      process.env.JWT_SECRET_KEY as string,
    );

    return res.status(200).json({
      success: true,
      token,
    });
  }
}
