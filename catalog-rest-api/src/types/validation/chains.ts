import { t } from "elysia";
import { base, baseSepolia } from "viem/chains";

export const chainsSchema = t.Union([
  t.Const(baseSepolia.id),
  t.Const(base.id),
]);
