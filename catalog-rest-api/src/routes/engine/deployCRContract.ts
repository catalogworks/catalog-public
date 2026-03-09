import { deployCRContractQueue } from "../../config/queue";
import { deployCRContractBodySchema } from "../../types/bodies/deployCRContract";
import { createEngineEndpoint } from "./common";
import type { DeployCRContractJobData } from "../../types/validation/deployCRContract";
import type { SupportedChainId } from "../../types/chains";

export const deployCRContractRoute = createEngineEndpoint<
  typeof deployCRContractBodySchema,
  DeployCRContractJobData
>({
  route: "/deployCRContract",
  queue: deployCRContractQueue,
  jobType: "DeployCRContract",
  bodySchema: deployCRContractBodySchema,
  summary: "submit a request to deploy a CRContract for a user",
  description:
    "submit a request to deploy a CRContract, creating a job and submits to queue",
  jobDataBuilder: (job) => ({ chainId: job.chainId as SupportedChainId}),
}).transform((x) => {
  if (typeof x.chainId === "string") {
    x.chainId = Number.parseInt(x.chainId);
  }
});
