import { t, type Elysia } from "elysia";
import { processPayPalWebhookEvent } from "../utils/paypal/paypalWebhook";

export const paypalWebhookReceiverRoute = (app: Elysia) =>
  app.post(
    "/paypalWebhookReceiver",
    async ({ set, headers, body }) => {
      const result = await processPayPalWebhookEvent(
        body,
        headers as Record<string, string>,
      );
      set.status = result.status;
      return result.body;
    },
    {
      type: "application/json",
      response: {
        200: t.Object({
          message: t.String(),
          jobId: t.String(),
        }),
        202: t.Object({
          message: t.String(),
        }),
        400: t.Object({
          error: t.String(),
        }),
        500: t.Object({
          error: t.String(),
        }),
      },
      detail: {
        summary: "receive paypal webhook events",
        description: "receive paypal webhook events and process them",
      },
    },
  );
