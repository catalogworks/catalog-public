import { useRef, useState, useCallback } from "react";
import { getHandlesForAddresses, mapResponseToObject } from "@/utils/users";

export const useUserDetails = () => {
  const [userHandles, setUserHandles] = useState<UserDetails>({});
  const [handlesLoading, setHandlesLoading] = useState<boolean>(false);
  const previousHandles = useRef<UserDetails>(userHandles);
  const prevIdQueue = useRef<string[]>([]);

  const fetchHandles = async (idsArray: string[]) => {
    setHandlesLoading(true);
    try {
      const users = await getHandlesForAddresses(idsArray);
      const userObject = mapResponseToObject(users);
      previousHandles.current = {
        ...previousHandles.current,
        ...userObject,
      };
      setUserHandles(previousHandles.current);
    } catch (e) {
      console.error("Error while fetching user details: " + e.message);
    }

    prevIdQueue.current = [];
    setHandlesLoading(false);
  };

  // ensure unique , non null, lowercase addresses
  const fetchUserInfoByAddresses = useCallback((addresses: string[]) => {
    const keys = Object.keys(previousHandles.current);
    const uniqueAddresses = Array.from(new Set(addresses));
    const filteredList = uniqueAddresses.filter(
      (id) => id && !keys.includes(id.toLowerCase()),
    );
    const lowerCaseList = filteredList.map((addy) => addy.toLowerCase());

    // set list to be fetched
    prevIdQueue.current = lowerCaseList;
    if (prevIdQueue.current.length) {
      fetchHandles(prevIdQueue.current);
    }
  }, []);

  // helpers
  const getHandle = (address: string): string =>
    userHandles[address?.toLowerCase()]?.handle;

  const getUri = (address: string): string =>
    userHandles[address?.toLowerCase()]?.picture_uri;

  return {
    handlesLoading,
    fetchUserInfoByAddresses,
    getHandle,
    getUri,
  };
};
