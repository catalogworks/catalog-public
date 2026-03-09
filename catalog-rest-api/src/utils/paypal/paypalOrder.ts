import type {
  PayPalPurchaseMetadata,
  PayPalWebhookEvent,
} from "../../types/bodies/paypal";
import { redisConnectionPayPalOrders } from "../../config/redis";

// Helper function to serialize metadata for PayPal
export function serializePayPalMetadata(
  metadata: PayPalPurchaseMetadata,
): string {
  return JSON.stringify(metadata);
}

// Helper function to deserialize metadata from PayPal
export async function deserializePayPalMetadata(
  customId: string,
): Promise<PayPalPurchaseMetadata> {
  try {
    return JSON.parse(customId) as PayPalPurchaseMetadata;
  } catch (error) {
    console.error("Error deserializing PayPal metadata:", error);
    throw new Error("Invalid PayPal metadata format");
  }
}

/**
 * Helper function to check if the PayPal webhook event is from a sandbox environment
 * @param body the paypal webhook event body
 * @returns true if the environment is sandbox, false otherwise
 */
export function isPayPalEnvironmentSandbox(body: PayPalWebhookEvent): boolean {
  // check the links for sandbox URLs
  return (
    body.links?.some((link) => link.href.includes("sandbox.paypal.com")) ??
    false
  );
}

/**
 * Helper function to extract net value from PayPal webhook body
 * @param body the paypal webhook event body
 * @param sandbox whether the webhook is from a sandbox environment, defaults to false
 * @returns the net value of the transaction
 * @throws {Error} if the body is missing required fields
 */
export function extractPayPalNetValue(body: PayPalWebhookEvent): string {
  try {
    if (!body.resource.seller_receivable_breakdown) {
      throw new Error(
        "Missing seller_receivable_breakdown in PayPal webhook body",
      );
    }

    const breakdown = body.resource.seller_receivable_breakdown;

    if (!breakdown.gross_amount || !breakdown.gross_amount.value) {
      throw new Error("Missing gross_amount in PayPal webhook body");
    }

    if (!breakdown.net_amount || !breakdown.net_amount.value) {
      throw new Error("Missing net_amount in PayPal webhook body");
    }

    if (isPayPalEnvironmentSandbox(body)) {
      // return gross amount for sandbox to avoid falsy fee computations in sandbox
      return breakdown.gross_amount.value;
    }

    return breakdown.net_amount.value;
  } catch (error) {
    console.error(
      "Error extracting net value from PayPal webhook body:",
      error,
    );
    throw new Error("Invalid PayPal webhook body format");
  }
}

const MAX_RETRIES = 5;
const INITIAL_DELAY = 1000; // 1 second
const MAX_DELAY = 5000; // 5 seconds
const OPERATION_TIMEOUT = 10000; // 10 seconds

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function retryOperation<T>(
  operation: () => Promise<T>,
  retries: number = MAX_RETRIES,
): Promise<T> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await Promise.race([
        operation(),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error("Operation timed out")),
            OPERATION_TIMEOUT,
          ),
        ),
      ]);
      return result;
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      const backoffDelay = Math.min(
        INITIAL_DELAY * 2 ** (attempt - 1),
        MAX_DELAY,
      );
      console.log(
        `Attempt ${attempt} failed. Retrying in ${backoffDelay}ms...`,
      );
      await delay(backoffDelay);
    }
  }
  throw new Error(
    "This should not be reachable! - retryOperation in paypal redis",
  );
}

/**
 * fetch associated metadata for a PayPal order from Redis (with retries)
 * @param orderId the paypal order id
 * @returns the metadata associated with the order
 */
export const fetchPayPalOrderMetadata = async (
  orderId: string,
): Promise<PayPalPurchaseMetadata> => {
  try {
    return await retryOperation(async () => {
      console.log(`Fetching metadata for order ${orderId}`);
      const res = await redisConnectionPayPalOrders.get(orderId);

      if (!res) {
        throw new Error("Metadata not found");
      }

      const serialized = await deserializePayPalMetadata(res);
      return serialized;
    });
  } catch (error) {
    const e = error as Error;
    console.error(
      `Failed to fetch PayPal order metadata after ${MAX_RETRIES} attempts: ${e.message}`,
    );
    throw new Error(
      "Failed to fetch PayPal order metadata from Redis after multiple attempts",
    );
  }
};

/**
 * update metadata for a PayPal order in Redis (with retries)
 * @param orderId the paypal order id
 * @param metadata the updated metadata object
 * @returns true if the metadata was updated successfully
 */
export const updatePaypalOrderMetadataWithJobId = async (
  orderId: string,
  metadata: PayPalPurchaseMetadata,
): Promise<boolean> => {
  try {
    return await retryOperation(async () => {
      const serialized = serializePayPalMetadata(metadata);
      const res = await redisConnectionPayPalOrders.set(orderId, serialized);

      if (res !== "OK") {
        throw new Error("Failed to update metadata");
      }

      return true;
    });
  } catch (error) {
    const e = error as Error;
    console.error(
      `Failed to update PayPal order metadata after ${MAX_RETRIES} attempts: ${e.message}`,
    );
    throw new Error(
      "Failed to update PayPal order metadata in Redis after multiple attempts",
    );
  }
};
