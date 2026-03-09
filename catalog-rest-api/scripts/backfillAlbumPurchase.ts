import "dotenv/config";
import { Pool } from "pg";
import { purchaseCRAlbumQueue } from "../src/config/queue";
import { workerEvents } from "../src/workers/logging";
import type { PurchaseAlbumJobData } from "../src/types/validation/onPurchaseAlbum";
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
  release_id: string;
  paypal_order_id: string;
  purchase_price: number;
  status: string;
}

const backfillAlbumPurchase = async (
  buyerId: string,
  releaseId: string,
): Promise<void> => {
  try {
    console.log("\n=== Backfill Album Purchase ===");
    console.log("Buyer ID:", buyerId);
    console.log("Release ID:", releaseId);

    // Query the purchases table
    const query = `
      SELECT buyer_id, release_id, paypal_order_id, purchase_price, status
      FROM purchases
      WHERE buyer_id = $1 AND release_id = $2
      ORDER BY purchased_at DESC
      LIMIT 1
    `;

    const result = await pool.query<PurchaseRecord>(query, [
      buyerId,
      releaseId,
    ]);

    if (result.rows.length === 0) {
      console.error(
        "\nERROR: No purchase found for buyer_id=%s and release_id=%s",
        buyerId,
        releaseId,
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
    const jobData: PurchaseAlbumJobData = {
      userId: purchase.buyer_id,
      releaseId: purchase.release_id,
      uuid: `backfill-album-${purchase.paypal_order_id}`,
      purchasePrice: purchase.purchase_price,
      paypalOrderId: purchase.paypal_order_id,
    };

    const queue = purchaseCRAlbumQueue;
    const jobType: JobType = "PurchaseCRAlbum";
    const jobName = constructJobNameFromType(jobType);
    const jobId =
      "backfill-album-" +
      getHashedString(purchase.paypal_order_id + Math.random().toString());

    console.log("\nAdding job to queue...");
    console.log("  Job ID:", jobId);
    console.log("  Job Name:", jobName);
    console.log("  Queue:", "purchaseCRAlbum");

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
      "Usage: bun scripts/backfillAlbumPurchase.ts <buyerId> <releaseId>",
    );
    console.error("\nExample:");
    console.error(
      "  bun scripts/backfillAlbumPurchase.ts 0xc78499693145873a47dfcc768aee3a85403c559f 7af7c974-7b45-4a83-8966-27b7c2294235",
    );
    process.exit(1);
  }

  const [buyerId, releaseId] = args;

  // Initialize workers (this spawns all the workers like index.ts does)
  workerEvents();

  await backfillAlbumPurchase(buyerId, releaseId);

  console.log("Waiting for job to be picked up by worker...");
};

main();
