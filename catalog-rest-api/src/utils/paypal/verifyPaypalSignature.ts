import crc32 from "../../../lib/crc32";
import { getPaypalCertificate } from "./paypalCertificate";
import crypto from "node:crypto";

export const verifyPaypalSignature = async (
  // biome-ignore lint/suspicious/noExplicitAny: FORGIVE ME TYPESCRIPT, I MUST SIN
  event: any,
  headers: Record<string, string>,
  webhookId: string,
) => {
  try {
    const transmissionId = headers["paypal-transmission-id"];
    const timestamp = headers["paypal-transmission-time"];

    if (!transmissionId || !timestamp) {
      throw new Error("missing transmission id or timestamp");
    }

    const crcComputation = crc32(event);
    const crc = Number.parseInt(`0x${crcComputation.toString("hex")}`);

    const message = `${transmissionId}|${timestamp}|${webhookId}|${crc}`;
    console.log("original signed paypal message:", message);

    // fetch paypal certificate (or download if not cached)
    const certPem = await getPaypalCertificate(headers["paypal-cert-url"]);

    // create a buffer from the base64 encoded siganture
    const signatureBuffer = Buffer.from(
      headers["paypal-transmission-sig"],
      "base64",
    );

    // verify the signature
    const verifier = crypto.createVerify("sha256");
    verifier.update(message);

    // @ts-ignore - required
    return verifier.verify(certPem, signatureBuffer);
  } catch (e) {
    console.error(e);
    throw new Error("Failed to verify paypal signature");
  }
};
