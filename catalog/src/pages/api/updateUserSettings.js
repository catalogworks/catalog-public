import Joi from "joi";
import joiErrorTransformer from "utils/api/joiErrorTransformer";

// GQL
import { UPDATE_USER_SETTINGS } from "gql/mutations";
import { makeGqlRequestApi } from "utils/api/services";

// Constants
import { LOWERCASE_ALPHA_NUM_PATTERN } from "constants/forms";
import {
  MIN_HANDLE_LENGTH,
  MAX_HANDLE_LENGTH,
  MIN_DISPLAY_NAME_LENGTH,
  MAX_DISPLAY_NAME_LENGTH,
} from "constants/user";
import {
  USER_NOT_UPDATED_ERR,
  USER_ALREADY_EXISTS,
  RESTRICTED_HANDLE,
  HASURA_QUERY,
} from "constants/errors";

// Utils
import { validateUserUpdateRequest } from "utils/api/user";

export default async function handler(req, res) {
  if (req.method === "POST") {
    // Check for authorization
    const bearer = req.headers.authorization;
    if (!bearer) return res.status(401).json(USER_NOT_UPDATED_ERR);

    // Validate request body, if invalid throw 404 with returned error
    const { errors, error } = validateUpdateUserSettingsInput(req.body);

    if (errors)
      return res
        .status(404)
        .json(joiErrorTransformer(USER_NOT_UPDATED_ERR, errors));
    if (error)
      return res
        .status(404)
        .json(joiErrorTransformer(USER_NOT_UPDATED_ERR, error));

    try {
      // Validate the user update request, if invalid throw 403 with returned error
      await validateUserUpdateRequest(req.body);

      const payload = { ...req.body };
      const user = (
        await makeGqlRequestApi(UPDATE_USER_SETTINGS, payload, {
          bearer,
          role: "self",
        })
      ).update_users_by_pk;
      console.log("User settings updated 👤⚙️💾✅", { user });

      // TODO - return new token?
      return res.status(200).json({ success: true, user });
    } catch (err) {
      console.error("Failed to update user settings 👤⚙️💾🛑", {
        err,
        errType: err.type,
      });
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

const validateUpdateUserSettingsInput = (user) => {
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
    accepts_system_emails: Joi.boolean(),
  });
  return schema.validate(user, { abortEarly: false });
};
