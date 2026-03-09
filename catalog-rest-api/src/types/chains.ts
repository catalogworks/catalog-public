import type { Static } from "elysia";
import type { chainsSchema } from "./validation/chains";

export type SupportedChainId = Static<typeof chainsSchema>;
