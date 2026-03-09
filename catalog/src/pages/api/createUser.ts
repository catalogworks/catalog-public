// GQL
import { makeGqlRequestApi } from "@/utils/api/services";
import { CREATE_USER } from "@/gql/mutations";

// Constants
import { LOWERCASE_ALPHA_NUM_PATTERN } from "@/constants/forms";
import {
  MAX_DISPLAY_NAME_LENGTH,
  MAX_HANDLE_LENGTH,
  MIN_DISPLAY_NAME_LENGTH,
  MIN_HANDLE_LENGTH,
} from "@/constants/user";
import {
  HASURA_QUERY,
  SIGNER_MISMATCH_ERR,
  SIGNUP_FAILED_ERR,
  USER_ALREADY_EXISTS_ERR,
} from "@/constants/errors";

// Utils
import {
  type Address,
  type SignableMessage,
  createPublicClient,
  http,
} from "viem";
import * as Sentry from "@sentry/nextjs";
import { generateHandle } from "@/utils/api/user";
import { mainnet } from "viem/chains";
import joiErrorTransformer from "@/utils/api/joiErrorTransformer";
import jwt from "jsonwebtoken";
import Joi from "joi";

interface CreateUserInput {
  signature: `0x${string}` | Uint8Array;
  rawMessage: SignableMessage;
  userInfo: {
    id: string | Address;
    name: string;
    handle: string;
    email?: string | null;
  };
}

const publicClient = createPublicClient({
  chain: mainnet,
  transport: http(
    `https://mainnet.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
  ),
});

export default async function handler(req, res) {
  if (req.method === "POST") {
    const { signature, rawMessage, userInfo } = req.body as CreateUserInput;

    // Format handle from given display name
    const handle = generateHandle(userInfo.handle);

    // @ts-ignore
    const { errors, error } = validateCreateUserInput({ ...userInfo, handle });

    if (errors)
      return res
        .status(404)
        .json(joiErrorTransformer(SIGNUP_FAILED_ERR, errors));
    if (error)
      return res
        .status(404)
        .json(joiErrorTransformer(SIGNUP_FAILED_ERR, error));

    // Validate that the signature is valid (signer addr = the addr of the person who is signing)
    const isValidSignature = await publicClient.verifyMessage({
      address: userInfo.id as Address,
      message: rawMessage,
      signature: signature,
    });

    if (!isValidSignature) {
      return res.status(401).json(SIGNER_MISMATCH_ERR);
    }

    try {
      // Create User is an admin function
      const user = (
        await makeGqlRequestApi(
          CREATE_USER,
          { ...userInfo, handle },
          { isAdmin: true },
        )
      ).insert_users_one;

      console.log("User created 👤✅", { user });

      // Return token with user info
      const token = jwt.sign(
        {
          user,
          userId: user.id,
          "https://hasura.io/jwt/claims": {
            "x-hasura-user-id": user.id,
            "x-hasura-default-role": "user",
            "x-hasura-allowed-roles": ["user", "self"],
          },
        },
        process.env.JWT_SECRET_KEY,
      );

      return res.status(200).json({ success: true, token });
    } catch (err) {
      console.error("Failed to create user 👤🛑", { err });
      // Capture error
      Sentry.captureException(err);
      if (err.type === HASURA_QUERY) return res.status(403).json(err);
      return res.status(403).json(USER_ALREADY_EXISTS_ERR);
    }
  }
}

const validateCreateUserInput = (user) => {
  const schema = Joi.object({
    id: Joi.string().length(42).alphanum().lowercase().required(),
    handle: Joi.string()
      .trim()
      .min(MIN_HANDLE_LENGTH)
      .max(MAX_HANDLE_LENGTH)
      .lowercase()
      .pattern(LOWERCASE_ALPHA_NUM_PATTERN)
      .required(),
    name: Joi.string()
      .trim()
      .min(MIN_DISPLAY_NAME_LENGTH)
      .max(MAX_DISPLAY_NAME_LENGTH)
      .required(),
    email: Joi.string().trim().email().lowercase().allow(null),
  });
  return schema.validate(user, { abortEarly: false });
};
