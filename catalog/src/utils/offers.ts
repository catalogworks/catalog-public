// Constants
import { OFFER_CREATED } from "@/constants/squidward";
import {
  AMOUNT_IS_ZERO_ERR,
  BALANCE_TOO_LOW_ERR,
  SLICE_TOO_HIGH_ERR,
} from "@/constants/errors";

// Types
import {
  Squidward_Token,
  Squidward_V1_Offer,
} from "@/types/__generated__/hasura/types";

export const getUsersActiveOffer = (
  token: Partial<Squidward_Token>,
  userId: string,
): Squidward_V1_Offer =>
  token?.v1offers?.find(
    (offer) =>
      offer.status === OFFER_CREATED &&
      offer.offerer.toLowerCase() === userId?.toLowerCase(),
  );

export const isOfferInvalid = (
  balance: number,
  offer: { amount: number; slice: number },
  resaleRoyalty: number,
): boolean => {
  let err;
  const { amount, slice } = offer;

  // todo - validate the offer amount can be split by the offer shares

  if (!amount) err = { AMOUNT_IS_ZERO_ERR };
  if (amount > balance) err = { ...err, BALANCE_TOO_LOW_ERR };
  if (slice > 100 - resaleRoyalty) err = { ...err, SLICE_TOO_HIGH_ERR };

  return err || false;
};

export const getFormattedAge = (created: Date): string => {
  const now = new Date().getTime();
  const age = (now - created.getTime()) / 1000;

  let formattedAge, units;

  if (age < 60) {
    return "< 1 min";
  } else if (age >= 60 && age < 3600) {
    formattedAge = (age / 60).toFixed(0);
    units = " min";
  } else if (age >= 3600 && age < 86400) {
    formattedAge = (age / 3600).toFixed(0);
    units = " hr";
  } else {
    formattedAge = (age / 86400).toFixed(0);
    units = " day";
  }

  const plural = formattedAge > 1 ? "s" : "";
  return formattedAge + units + plural;
};
