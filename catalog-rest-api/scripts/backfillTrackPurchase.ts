import "dotenv/config";
import { Pool } from "pg";
import { purchaseCRTrackQueue } from "../src/config/queue";
import { workerEvents } from "../src/workers/logging";
import type { PurchaseTrackJobData } from "../src/types/validation/onPurchaseTrack";
import { constructJobNameFromType } from "../src/routes/engine/common";
import { getHashedString } from "../src/utils/files/hashUtils";
import type { JobType } from "../src/utils/jobs/jobData";

// Database connection for purchases table
const pool = new Pool({
  connectionString: process.env.CATALOG_AUDIT_DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

interface PurchaseRecord {
  buyer_id: string;
  track_id: string;
  paypal_order_id: string;
  purchase_price: number;
  status: string;
}

const backfillTrackPurchase = async (
  buyerId: string,
  trackId: string,
): Promise<void> => {
  try {
    console.log("\n=== Backfill Track Purchase ===");
    console.log("Buyer ID:", buyerId);
    console.log("Track ID:", trackId);

    // Query the purchases table
    const query = `
      SELECT buyer_id, track_id, paypal_order_id, purchase_price, status
      FROM purchases
      WHERE buyer_id = $1 AND track_id = $2
      ORDER BY purchased_at DESC
      LIMIT 1
    `;

    const result = await pool.query<PurchaseRecord>(query, [buyerId, trackId]);

    if (result.rows.length === 0) {
      console.error(
        "\nERROR: No purchase found for buyer_id=%s and track_id=%s",
        buyerId,
        trackId,
      );
      process.exit(1);
    }

    const purchase = result.rows[0];

    console.log("\nPurchase found:");
    console.log("  PayPal Order ID:", purchase.paypal_order_id);
    console.log("  Purchase Price:", purchase.purchase_price);
    console.log("  Status:", purchase.status);

    // Warning if purchase is already confirmed
    if (purchase.status === "confirmed") {
      console.warn(
        "\n!  WARNING: This purchase is already confirmed (status='confirmed').",
      );
      console.warn(
        "!  Proceeding anyway, but this may result in duplicate processing.\n",
      );
    }

    // Wait for workers to initialize
    console.log("\nInitializing workers...");
    await Bun.sleep(5000);

    // Construct job data
    const jobData: PurchaseTrackJobData = {
      userId: purchase.buyer_id,
      trackId: purchase.track_id,
      uuid: `backfill-track-${purchase.paypal_order_id}`,
      purchasePrice: purchase.purchase_price,
      paypalOrderId: purchase.paypal_order_id,
    };

    const queue = purchaseCRTrackQueue;
    const jobType: JobType = "PurchaseCRTrack";
    const jobName = constructJobNameFromType(jobType);
    const jobId =
      "backfill-track-" +
      getHashedString(purchase.paypal_order_id + Math.random().toString());

    console.log("\nAdding job to queue...");
    console.log("  Job ID:", jobId);
    console.log("  Job Name:", jobName);
    console.log("  Queue:", "purchaseCRTrack");

    const job = await queue.add(jobName, jobData, { jobId: jobId });

    console.log("\n✅ Job successfully added to queue!");
    console.log("Job ID:", job.id);
    console.log("\nYou can monitor the job status using the job ID above.");
    console.log("The worker will process this job and attempt the purchase.\n");
  } catch (error) {
    console.error("\n❌ Error during backfill:", error);
    throw error;
  } finally {
    await pool.end();
  }
};

// Parse command line arguments
const main = async () => {
  const args = process.argv.slice(2);

  if (args.length !== 2) {
    console.error(
      "Usage: bun scripts/backfillTrackPurchase.ts <buyerId> <trackId>",
    );
    console.error("\nExample:");
    console.error(
      "  bun scripts/backfillTrackPurchase.ts 0xc78499693145873a47dfcc768aee3a85403c559f abc123-track-id",
    );
    process.exit(1);
  }

  const [buyerId, trackId] = args;

  // Initialize workers (this spawns all the workers like index.ts does)
  workerEvents();

  await backfillTrackPurchase(buyerId, trackId);

  // Keep the process alive for a bit to allow job to be picked up
  console.log("Waiting for job to be picked up by worker...");
};

main();
