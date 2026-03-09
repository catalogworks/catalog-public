import jwt_decode from "jwt-decode";
import { JWT_NOT_FOUND_ERR } from "@/constants/errors";

interface DecodedJWT {
  user: {
    id: string;
    name: string;
    handle: string;
    email: string;
    description: string;
    picture_uri: string;
    isArtist: boolean;
    isCurator: boolean;
    isEmailVerified: boolean;
    accepts_system_emails: boolean;
  };
  userId: string;
  "https://hasura.io/jwt/claims": {
    "x-hasura-user-id": string;
    "x-hasura-default-role": string;
    "x-hasura-allowed-roles": string[];
  };
  iat: number;
}

export const setJWT = (token) => {
  localStorage.setItem("catalog_jwt", token);
};

export const clearJWT = () => localStorage.removeItem("catalog_jwt");

export const getJWT = () => localStorage.getItem("catalog_jwt");

export const parseJWTFromAuth = (header: string) => {
  if (!header) {
    return undefined;
  }
  const parts = header.split(" ");
  if (parts.length !== 2) {
    throw new Error(`Invalid Authorization header format: "${header}"`);
  }
  return parts[1];
};

export const getDecodedUserIdFromBearer = (bearer: string) => {
  const jwt = parseJWTFromAuth(bearer);
  const jwtDecoded: DecodedJWT = jwt_decode(jwt);
  return jwtDecoded?.userId;
};

export const getBearerToken = (): string => {
  const jwt = getJWT();
  if (!jwt) {
    return undefined;
  }
  const bearer = `Bearer ${jwt}`;
  return bearer;
};

export const decodeJWT = () => {
  const jwt = getJWT();
  if (!jwt) {
    throw JWT_NOT_FOUND_ERR;
  }
  try {
    return jwt_decode<DecodedJWT>(jwt);
  } catch (error) {
    console.error("Invalid JWT", { error });
    throw new Error("Invalid JWT");
  }
};
