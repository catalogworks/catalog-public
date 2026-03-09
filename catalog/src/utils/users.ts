// GQL
import { makeGqlRequest } from "@/utils/services";
import { GET_HANDLES_FROM_ADDRESSES } from "@/gql/queries";

// Utils
import { getIpfsUri } from "./ipfs";
import { getContractInfo } from "./records";

// Types
import { Users } from "@/types/__generated__/hasura/types";
import { GhostUser } from "@/utils/seo";
type SmolUser = {
  id: string;
  handle: string;
  name: string;
  picture_uri?: string;
};

export const getHandlesForAddresses = async (
  addresses: string[],
): Promise<SmolUser[]> => {
  try {
    if (!addresses.length || !addresses) return [];

    const { catalog_users: users } = await makeGqlRequest(
      GET_HANDLES_FROM_ADDRESSES,
      { addresses },
    );

    const handlesAndIds = [];

    addresses.forEach((address) => {
      const u = users.find((user: SmolUser) => user.id === address);

      //  If we find a user for this address (has a handle), push the user to the array
      if (u) return handlesAndIds.push(u);

      // Else create a fake handle and push the same Type object to the array
      const shortAddr = address.substring(0, 6);

      return handlesAndIds.push({
        id: address,
        handle: null,
        name: shortAddr,
      });
    });

    return handlesAndIds;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const getAvatarUri = (user: Users | GhostUser | any): string => {
  if (user?.picture_uri && user.picture_uri.includes("ipfs://")) {
    return getIpfsUri(user.picture_uri.replace("ipfs://", ""));
  } else {
    return null;
  }
};

export const handleFormatter = (
  handle: string | void,
  address: string,
): string => (handle ? `@${handle}` : address?.substring(0, 6));

export const profileRouteFormatter = (
  handle: string | void,
  address: string,
): string => {
  // Check for pre-defined contract addresses
  const contract = getContractInfo(address);

  if (contract) return `/id/${address}`;
  else if (handle) return `/${handle}`;
  else return `/id/${address}`;
};

export const mapResponseToObject = (array: any[]): any =>
  array.reduce((obj, item) => {
    obj[item.id] = item;
    return obj;
  }, {});
