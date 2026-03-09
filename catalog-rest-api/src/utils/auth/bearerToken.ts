export const extractBearerToken = (authorization: string): string => {
  return authorization.split(" ")[1];
};
