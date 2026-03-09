import Joi from "joi";
import joiErrorTransformer from "utils/api/joiErrorTransformer";

// GQL
import { UPDATE_USER_PROFILE } from "gql/mutations";
import { makeGqlRequestApi } from "utils/api/services";

// Constants
import {
  MIN_DISPLAY_NAME_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_DISPLAY_NAME_LENGTH,
  MAX_NUM_LINKS,
} from "constants/user";
import {
  USER_NOT_UPDATED_ERR,
  USER_ALREADY_EXISTS,
  RESTRICTED_HANDLE,
  HASURA_QUERY,
} from "constants/errors";

export default async function handler(req, res) {
  if (req.method === "POST") {
    // Check for authorization
    const bearer = req.headers.authorization;
    if (!bearer) return res.status(401).json(USER_NOT_UPDATED_ERR);

    // Validate request body, if invalid throw 404 with returned error
    const { errors, error } = valdiateInput(req.body);

    if (errors)
      return res
        .status(404)
        .json(joiErrorTransformer(USER_NOT_UPDATED_ERR, errors));
    if (error)
      return res
        .status(404)
        .json(joiErrorTransformer(USER_NOT_UPDATED_ERR, error));

    // TODO - validate user auth  - user can only update their own row
    try {
      // Validate the user update request, if invalid throw 403 with returned error
      const payload = {
        ...req.body,
      };

      console.log("updateUserProfile", { payload });

      const user = (
        await makeGqlRequestApi(UPDATE_USER_PROFILE, payload, {
          bearer,
          role: "self",
        })
      ).update_users_by_pk;
      console.log("User profile updated 👤💾✅", { user });

      // TODO - return new token?
      return res.status(200).json({ success: true, user });
    } catch (err) {
      console.error("Failed to update user 👤💾🛑", { err, errType: err.type });
      // If we recognize a specific error type, throw it
      if (
        [USER_ALREADY_EXISTS, RESTRICTED_HANDLE, HASURA_QUERY].includes(
          err.type,
        )
      ) {
        return res.status(403).json(err);
      }
      // Else throw generic error
      return res.status(403).json(USER_NOT_UPDATED_ERR);
    }
  }
}

const valdiateInput = (user) => {
  const schema = Joi.object({
    id: Joi.string().alphanum().length(42).required(),
    name: Joi.string()
      .trim()
      .min(MIN_DISPLAY_NAME_LENGTH)
      .max(MAX_DISPLAY_NAME_LENGTH)
      .required(),
    description: Joi.string().max(MAX_DESCRIPTION_LENGTH).allow(null, ""), // todo - prevent script injections?
    picture_uri: Joi.string().uri().allow(null),
    links: Joi.array()
      .items(
        Joi.object({
          url: Joi.string(), // TODO - prevent script injection
          user_id: Joi.string().alphanum().length(42),
          type: Joi.string(), // todo - validate enum
        }),
      )
      .max(MAX_NUM_LINKS)
      .unique(),
  });
  return schema.validate(user, { abortEarly: false });
};
