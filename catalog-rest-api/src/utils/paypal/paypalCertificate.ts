import { readFile, stat, writeFile } from "node:fs/promises";
import { get, type RequestOptions } from "node:https";
import { publicPath } from "../files/fileUtils";

const PAYPAL_CERT_PATHS = {
  SANDBOX: `${publicPath}paypal_sandbox_cert.pem`,
  PRODUCTION: `${publicPath}paypal_production_cert.pem`,
} as const;

const PAYPAL_CERT_CONFIG = {
  MAX_AGE_MSG: 6 * 60 * 60 * 1000, // 6 hours
  DOWNLOAD_TIMEOUT_MS: 10000, // 10 seconds
} as const;

interface PayPalCertificateError extends Error {
  code?: string;
}

const validateCertificate = (cert: string): boolean => {
  return cert.includes("BEGIN CERTIFICATE") && cert.includes("END CERTIFICATE");
};

const downloadCertificate = async (certificateURL: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const request = get(certificateURL, (res) => {
      if (!res.statusCode || res.statusCode !== 200) {
        reject(
          new Error(
            `Failed to download paypal certificate: HTTP ${res.statusCode} `,
          ),
        );
        return;
      }

      const chunks: Uint8Array[] = [];
      res.on("data", (chunk: Uint8Array) => chunks.push(chunk));
      res.on("end", () => {
        const buffer = Buffer.concat(chunks);
        const data = buffer.toString("utf-8");
        resolve(data);
      });
    });

    request.on("error", (err: PayPalCertificateError) => {
      reject(
        new Error(
          `Network error while downloading paypal certificate: ${err.message} `,
        ),
      );
    });

    request.on("timeout", () => {
      request.destroy();
      reject(new Error("Timeout while downloading paypal certificate"));
    });
  });
};

const getCachedPaypalCertificate = async (
  certPath: string,
): Promise<string> => {
  try {
    const [cachedCert, stats] = await Promise.all([
      readFile(certPath, "utf-8"),
      stat(certPath),
    ]);

    const certAge = Date.now() - stats.mtime.getTime();
    if (certAge > PAYPAL_CERT_CONFIG.MAX_AGE_MSG) {
      throw new Error(
        `Certificate expired(age: ${Math.round(certAge / 1000 / 60)} minutes)`,
      );
    }

    if (!validateCertificate(cachedCert)) {
      throw new Error("Cached certificate is invalid");
    }

    return cachedCert;
  } catch (error) {
    if ((error as PayPalCertificateError).code === "ENOENT") {
      throw new Error("Cached certificate not found");
    }
    throw error;
  }
};

export const getPaypalCertificate = async (
  certificateURL: string,
): Promise<string> => {
  if (!certificateURL || !certificateURL.startsWith("https://")) {
    throw new Error("Invalid certificate URL");
  }

  const isSandbox = certificateURL.includes("sandbox");
  const certPath = isSandbox
    ? PAYPAL_CERT_PATHS.SANDBOX
    : PAYPAL_CERT_PATHS.PRODUCTION;
  const env = isSandbox ? "sandbox" : "production";

  try {
    // use cached cert first
    return await getCachedPaypalCertificate(certPath);
  } catch (error) {
    console.log(
      `Downloading fresh ${env} PayPal certificate: ${
        error instanceof Error ? error.message : "unknown error"
      } `,
    );
    try {
      const freshCert = await downloadCertificate(certificateURL);

      if (!validateCertificate(freshCert)) {
        throw new Error(`Downloaded ${env} certificate is invalid`);
      }

      // cache the new valid cert
      await writeFile(certPath, freshCert, "utf-8");
      return freshCert;
    } catch (downloadError) {
      throw new Error(
        `Failed to obtain ${env} paypal certificate: ${
          downloadError instanceof Error
            ? downloadError.message
            : "unknown error"
        } `,
      );
    }
  }
};
