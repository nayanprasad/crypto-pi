import { Elysia, t } from "elysia";
import { WebhookController } from "../controllers/webhook.controller";

/**
 * Webhook Routes
 * Defines all webhook endpoints for external services
 */
export const webhookRoutes = (app: Elysia) => {
  const controller = new WebhookController();

  return app.group("/api/v1/webhooks", (app) =>
    app
      /**
       * POST /api/v1/webhooks/cardano
       * Webhook for Cardano blockchain events
       */
      .post("/cardano", (context) => controller.handleCardanoWebhook(context), {
        body: t.Object({
          event_type: t.String(),
          transaction_hash: t.Optional(t.String()),
          block_height: t.Optional(t.Number()),
          confirmations: t.Optional(t.Number()),
          contract_address: t.Optional(t.String()),
          execution_result: t.Optional(t.Any()),
          gas_used: t.Optional(t.Number())
        }),
        detail: {
          summary: "Cardano Blockchain Webhook",
          description: "Receives blockchain events and transaction confirmations from Cardano network",
          tags: ["Webhooks", "Blockchain"]
        }
      })

      /**
       * POST /api/v1/webhooks/upi
       * Webhook for UPI payment status updates
       */
      .post("/upi", (context) => controller.handleUpiWebhook(context), {
        body: t.Object({
          event_type: t.String(),
          transaction_id: t.String(),
          utr: t.Optional(t.String()),
          status: t.String(),
          amount: t.Optional(t.Number()),
          error_message: t.Optional(t.String()),
          refund_utr: t.Optional(t.String()),
          timestamp: t.Optional(t.String())
        }),
        detail: {
          summary: "UPI Payment Webhook",
          description: "Receives UPI payment status updates from banking partner",
          tags: ["Webhooks", "Payments"]
        }
      })

      /**
       * POST /api/v1/webhooks/midnight
       * Webhook for Midnight privacy layer events
       */
      .post("/midnight", (context) => controller.handleMidnightWebhook(context), {
        body: t.Object({
          event_type: t.String(),
          wallet_address: t.Optional(t.String()),
          proof_commitment: t.Optional(t.String()),
          new_score: t.Optional(t.Number()),
          previous_score: t.Optional(t.Number()),
          data_hash: t.Optional(t.String())
        }),
        detail: {
          summary: "Midnight Privacy Layer Webhook",
          description: "Receives events from Midnight network for privacy and credit scoring",
          tags: ["Webhooks", "Privacy", "Credit Scoring"]
        }
      })
  );
};
