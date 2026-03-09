import {
  PAYPAL_PRODUCTION_WEBHOOK_ID,
  PAYPAL_SANDBOX_WEBHOOK_ID,
} from "../../config/paypal";
import { verifyPaypalSignature } from "./verifyPaypalSignature";
import type {
  PayPalPurchaseMetadata,
  PayPalWebhookEvent,
} from "../../types/bodies/paypal";
import {
  extractPayPalNetValue,
  fetchPayPalOrderMetadata,
  isPayPalEnvironmentSandbox,
  updatePaypalOrderMetadataWithJobId,
} from "./paypalOrder";
import { createAndDispatchPayPalPurchaseJob } from "./paypalPurchase";
import { updateLogPurchaseStatus } from "../pg/logPurchase";

export type PayPalWebhookProcessingResult =
  | { status: 200; body: { message: string; jobId: string } }
  | { status: 202; body: { message: string } }
  | { status: 400; body: { error: string } }
  | { status: 500; body: { error: string } };

/**
 * Process PayPal webhook event and create a purchase job
 * @param body the paypal webhook event body
 * @param headers the headers of the request
 * @returns {PayPalWebhookProcessingResult} the result of the processing
 */
export const processPayPalWebhookEvent = async (
  body: unknown,
  headers: Record<string, string>,
): Promise<PayPalWebhookProcessingResult> => {
  try {
    // verify webhook signature
    const bodyCopy = body as PayPalWebhookEvent;
    const isSandbox = isPayPalEnvironmentSandbox(bodyCopy);
    console.log("paypal webhook is sandbox?:", isSandbox);
    const webhookId = isSandbox
      ? PAYPAL_SANDBOX_WEBHOOK_ID
      : PAYPAL_PRODUCTION_WEBHOOK_ID;
    const validSignature = await verifyPaypalSignature(
      JSON.stringify(body),
      headers,
      webhookId,
    );
    if (!validSignature) {
      return {
        status: 400,
        body: {
          error: `Invalid PayPal signature for correlation id: ${headers["correlation-id"]}`,
        },
      };
    }

    const typedBody = body as PayPalWebhookEvent;

    if (typedBody.event_type !== "PAYMENT.CAPTURE.COMPLETED") {
      console.log("paypal webhook event type:", typedBody.event_type);
      return {
        status: 400,
        body: {
          error: `Invalid event type, received ${typedBody.event_type}, expected PAYMENT.CAPTURE.COMPLETED`,
        },
      };
    }

    // extract order id
    const orderId = typedBody.resource.supplementary_data?.related_ids.order_id;
    if (!orderId) {
      console.log("paypal webhook missing order id:", typedBody);
      return {
        status: 400,
        body: {
          error: "Missing order_id in PayPal webhook body",
        },
      };
    }

    updateLogPurchaseStatus(orderId);

    // fetch metadata from redis
    let metadata: PayPalPurchaseMetadata | null = null;
    try {
      metadata = await fetchPayPalOrderMetadata(orderId);

      if (!metadata) {
        console.log("paypal webhook failed to retrieve metadata:", orderId);
        return {
          status: 400,
          body: {
            error: "Failed to retrieve metadata for PayPal order",
          },
        };
      }
    } catch (error) {
      console.error("Error fetching metadata for PayPal order:", error);
      return {
        status: 500,
        body: {
          error: "Failed to fetch metadata for PayPal order",
        },
      };
    }

    // extract order amount from webhook body
    const orderAmount = extractPayPalNetValue(typedBody);

    // cerate and dispatch purchase job
    let jobId: string | null = null;
    try {
      jobId = await createAndDispatchPayPalPurchaseJob(
        metadata,
        orderAmount,
        orderId,
      );
    } catch (error) {
      if (error instanceof Error && error.message === "Job already exists") {
        return {
          status: 202,
          body: {
            message: "Job already exists",
          },
        };
      }
      console.error(`Error creating job for paypal order ${orderId}:`, error);
      return {
        status: 500,
        body: {
          error: "Failed to create job for PayPal order",
        },
      };
    }

    // update metadata with jobId
    try {
      const updatedMetadata: PayPalPurchaseMetadata = {
        ...metadata,
        jobId: jobId,
      };
      const updateResult = await updatePaypalOrderMetadataWithJobId(
        orderId,
        updatedMetadata,
      );

      if (!updateResult) {
        console.error(
          `Failed to update metadata with jobId for PayPal order ${orderId}`,
        );
        return {
          status: 500,
          body: {
            error: "Failed to update metadata with jobId",
          },
        };
      }
    } catch (error) {
      console.error(
        `Error updating metadata with jobId for PayPal order ${orderId}:`,
        error,
      );
      return {
        status: 500,
        body: {
          error: "Failed to update metadata with jobId",
        },
      };
    }

    // return success
    return {
      status: 200,
      body: {
        message: "Successfully processed PayPal webhook",
        jobId: jobId,
      },
    };
  } catch (error) {
    console.error("Unexpected error in processPayPalWebhookEvent:", error);
    return {
      status: 500,
      body: {
        error: "Failed to process PayPal webhook",
      },
    };
  }
};
