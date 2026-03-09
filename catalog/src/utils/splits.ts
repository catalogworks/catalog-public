// Utils
import { getUserByHandleOrId } from "./api/user";
import { find as _find } from "lodash";

// Types
import type { Recipients } from "@/types/splits";
import type { Split } from "@0xsplits/splits-sdk/types";

export const getThreeRecipients = (recipients: Recipients[]) => {
  const top3Allocations = recipients
    .sort((a, b) => b.percentAllocation - a.percentAllocation)
    .slice(0, 3);

  const controller = _find(recipients, (recipient) => !!recipient.isController);
  const sortedRecipients = top3Allocations.filter(
    (recipient) => !recipient.isController,
  );

  if (controller) {
    sortedRecipients.unshift(controller);
  }
  if (sortedRecipients.length > 3) {
    sortedRecipients.pop();
  }

  return sortedRecipients;
};
export const isMutableSplit = (split: Split) => !!split.controller;

export const isUserTheController = (split: Split, address: `0x${string}`) => {
  if (!address) {
    return false;
  }
  return (
    isMutableSplit(split) &&
    address &&
    split.controller.address.toLowerCase() === address.toLowerCase()
  );
};

export const getCatalogUser = async (address: `0x${string}`) => {
  try {
    const user = await getUserByHandleOrId(address);
    if (user) {
      return {
        name: user.name,
        handle: user.handle,
        avatar: user.picture_uri,
      };
    }
  } catch (error) {
    console.error(error);
  }
};
