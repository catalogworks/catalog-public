import { Pool } from "pg";

// TODO - test bun v1.2 native postgres bindings to replace the pg pool
const pool = new Pool({
  connectionString: process.env.CATALOG_AUDIT_DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export const updateLogPurchaseStatus = async (
  orderId: string,
  status: "processing" | "confirmed" | "error" = "processing",
  {
    transactionHash,
    error,
  }: {
    transactionHash: string | null;
    error: string | null;
  } = {
      transactionHash: null,
      error: null,
    },
) => {
  try {
    console.log(
      "update purchase paypal_order_id=%s status=%s",
      orderId,
      status,
    );
    const query = `UPDATE purchases SET status = $1, transaction_hash = $2, error_code = $3 WHERE paypal_order_id = $4`;
    const values = [status, transactionHash, error, orderId];
    const result = await pool.query(query, values);
    return result;
  } catch (error) {
    console.error("Error updating purchase status:", error);
  }
};

export const updateLogPurchaseSlippageStatus = async (
  orderId: string,
  slippageRequired: boolean,
) => {
  try {
    console.log(
      "update purchase paypal_order_id=%s slippageRequired=%s",
      orderId,
      slippageRequired,
    );
    const query = `UPDATE purchases SET required_fee_slippage = $1 WHERE paypal_order_id = $2`;
    const values = [slippageRequired, orderId];
    const result = await pool.query(query, values);
    return result;
  } catch (error) {
    console.error("Error updating purchase slippage status:", error);
  }
};

