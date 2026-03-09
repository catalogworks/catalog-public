// Constants
import { ASK_CREATED } from "@/constants/squidward";

// Utils
import { isEqual } from "lodash";

// Types
import {
  Squidward_Token,
  Squidward_V1_Ask,
  Squidward_V3_Ask,
} from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

export const getHasActiveV3Ask = (token: Partial<Squidward_Token>): boolean =>
  token?.currentV3Ask && !!token?.currentV3Ask[0]?.amount;

/*
 * This util serves as a workaround to a limitation presented by the legacy zora media contract.
 * The old contract design functionality automatically fills an "Ask" if a "Bid" matches the "Ask" price
 * But the _transfer functions mutate data in a mapping and "Ask" events emitted don't provide a reliable source of truth.
 *
 * Note that for this function to work, the v1asks and currentV1Ask queries must pull the exact same properties
 */
export const getActiveV1Ask = (
  currentV1Ask: RecursivePartial<Squidward_V1_Ask>,
  v1Asks: RecursivePartial<Squidward_V1_Ask>[],
): RecursivePartial<Squidward_V1_Ask> => {
  // v1Asks should return an array containing the most recent ask first
  // if latestAsk has been filled, it won't have the status 'CREATED'
  const latestAsk = v1Asks ? v1Asks[0] : null;
  return currentV1Ask?.status === ASK_CREATED &&
    isEqual(currentV1Ask, latestAsk)
    ? currentV1Ask
    : null;
};

export const getCurrentAsk = (
  token: RecursivePartial<Squidward_Token>,
): RecursivePartial<Squidward_V1_Ask | Squidward_V3_Ask> => {
  const currentV1Ask = getActiveV1Ask(token?.currentV1Ask[0], token?.v1asks);
  const currentV3Ask = token?.currentV3Ask[0]?.amount
    ? token?.currentV3Ask[0]
    : null;
  return currentV3Ask ?? currentV1Ask;
};
