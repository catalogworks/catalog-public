import crypto from "node:crypto";

if (!process.env.ENCRYPTION_KEY && process.env.NODE_ENV === "production") {
  console.error("ENCRYPTION_KEY is required in production environment");
}

const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY ||
  "5dfb9cf4766693081a7a4664e1de8b5842a10b093f8720d982fa5f46a47e4085"; // Must be 256 bits (32 characters). This is a default key for development purposes only.
const IV_LENGTH = 12;

/**
 * Encrypts a string using aes-256-gcm
 * @param input - The string to encrypt
 * @returns Object containing the encrypted string, iv, and authTag
 */
export const encryptString = (input: string) => {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const buffer = Buffer.from(ENCRYPTION_KEY, "hex");
    const cipher = crypto.createCipheriv("aes-256-gcm", buffer, iv);
    let encrypted = cipher.update(input, "utf8", "hex");
    encrypted += cipher.final("hex");
    const authTag = cipher.getAuthTag().toString("hex");

    return {
      encrypted: encrypted,
      iv: iv.toString("hex"),
      authTag: authTag,
    };
  } catch (error) {
    console.error("error encrypting string", error);
    throw error;
  }
};

/**
 * Decrypts a string using aes-256-gcm
 * @param encryptedInput - The encrypted string
 * @param iv - The iv used to encrypt the string
 * @param authTag - The authTag used to encrypt the string
 * @returns The decrypted string
 */
export const decryptString = (
  encryptedInput: string,
  iv: string,
  authTag: string,
) => {
  try {
    const keyBuffer = Buffer.from(ENCRYPTION_KEY, "hex");
    const ivBuffer = Buffer.from(iv, "hex");
    const authTagBuffer = Buffer.from(authTag, "hex");
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      keyBuffer,
      ivBuffer,
    );
    decipher.setAuthTag(authTagBuffer);

    let decrypted = decipher.update(encryptedInput, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (error) {
    console.error("error decrypting string", error);
    throw error;
  }
};

interface BearerEncrypted {
  encrypted: string;
  iv: string;
  authTag: string;
}

export const decryptToken = (encryptedToken?: BearerEncrypted): string => {
  // get encrypted bearer token from job data + decrypt
  if (!encryptedToken) {
    throw new Error("No bearer token provided");
  }

  const decryptedToken = decryptString(
    encryptedToken.encrypted,
    encryptedToken.iv,
    encryptedToken.authTag,
  );
  return decryptedToken;
};
