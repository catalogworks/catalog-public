import type { ArweaveResult } from "../upload/arweave";
import type { Readable } from "node:stream";

export type HashedArweaveResult = ArweaveResult & {
  sha256_hash: string;
};

export const sha256FromStream = async (stream: Readable): Promise<string> => {
  return new Promise((resolve, reject) => {
    const hasher = new Bun.CryptoHasher("sha256");

    stream.on("data", (chunk) => {
      hasher.update(chunk);
    });

    stream.on("end", () => {
      const hex = hasher.digest("hex");
      resolve(`0x${hex}`);
    });

    stream.on("error", (err) => {
      reject(err);
    });
  });
};

export const sha256FromBuffer = (buffer: Buffer) => {
  const hasher = new Bun.CryptoHasher("sha256");
  hasher.update(buffer);

  const hex = hasher.digest("hex");
  return `0x${hex}`;
};

export const sha256FromString = (text: string) => {
  return sha256FromBuffer(Buffer.from(text));
};

export const getHashedString = (inputString: string): string => {
  const hasher = new Bun.CryptoHasher("blake2b256");
  hasher.update(inputString);
  const returnHash = hasher.digest("hex");
  const returnString = returnHash.substring(0, 8);
  return returnString;
};

export const getHashedObject = (inputObject: object): string => {
  const inputString = JSON.stringify(
    inputObject,
    Object.keys(inputObject).sort(),
  );
  return getHashedString(inputString);
};

export const appendSha256s = (
  results: ArweaveResult[],
  data: string[],
): HashedArweaveResult[] => {
  return results.map((x, i) => ({
    ...x,
    sha256_hash: sha256FromString(data[i]),
  }));
};
