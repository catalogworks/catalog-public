import { INVALID_HANDLE } from "../../constants/jobErrors";
import { getUserHandles } from "../../queries/getUserHandles";
import type { InsertUserParams } from "../../types/gql/mutations/insertUsers";
import { generateUniqueHandleWithRandomSuffix } from "./generateHandle";
import { CustomError } from "../jobs/jobErrors";

const MAX_ATTEMPTS = 8;

export const validateUsers = async (users: InsertUserParams[]) => {
  const handles = users.map((x) => x.handle);
  let fetchedHandles = await getUserHandles(handles);

  let attempts = 0;
  while (fetchedHandles.length > 0) {
    for (const handle of fetchedHandles) {
      const user = users.find((x) => x.handle === handle);
      if (user) {
        user.handle = generateUniqueHandleWithRandomSuffix(user.name);
      }
    }
    fetchedHandles = await getUserHandles(users.map((x) => x.handle));
    attempts++;
    if (attempts > MAX_ATTEMPTS) {
      throw new CustomError(
        INVALID_HANDLE,
        "Could not generate a unique handle for collaborator",
      );
    }
  }
  return users;
};
