// Types
import type { Queue } from "bullmq";
import type { Static } from "elysia";
import type Elysia from "elysia";
import type { JobType } from "../../utils/jobs/jobData";
import type { PurchaseTrackBodySchema } from "../../types/bodies/onPurchaseTrack";
import type { PurchaseTrackJobData } from "../../types/validation/onPurchaseTrack";
import type { DeployCRContractJobData } from "../../types/validation/deployCRContract";
import type { deployCRContractBodySchema } from "../../types/bodies/deployCRContract";
import type { SetupCRAlbumJobData } from "../../types/validation/setupCRAlbum";
import type { SetupCRAlbumBodySchema } from "../../types/bodies/setupCRAlbum";
import type { PurchaseCosignTokenBodySchema } from "../../types/bodies/onPurchaseCosignToken";
import type { PurchaseCosignTokenJobData } from "../../types/validation/onPurchaseCosignToken";
import type { SetupCRTrackBodySchema } from "../../types/bodies/setupCRTrack";

// Constants
import {
  JOB_ROUTE_RESPONSE,
  JOB_ROUTE_RESPONSE_DETAIL,
} from "../../utils/jobs/jobResponse";
import { authenticate, type AuthParams } from "../../utils/auth/auth";
import { handleUploadJob } from "../../utils/jobs/jobEndpoint";
import { encryptString } from "../../utils/auth/encryption";
import type { SetupCRTrackJobData } from "../../types/validation/setupCRTrack";
import type { DistributeSplitsJobData } from "../../types/validation/distributeSplits";
import type { distributeSplitsBodySchema } from "../../types/bodies/distributeSplits";
import type { FundArweaveJobData } from "../../types/validation/fundArweave";
import type { FundArweaveBodySchema } from "../../types/bodies/fundArweave";
import type { withdrawUSDCBodySchema } from "../../types/bodies/withdrawUSDC";
import type { WithdrawUSDCJobData } from "../../types/validation/withdrawUSDC";
import type { UpdateCRReferralRewardBodySchema } from "../../types/bodies/updateCRReferralReward";
import type { UpdateCRReferralRewardJobData } from "../../types/validation/updateCRReferralReward";
import type { Submit7702UpgradeBodySchema } from "../../types/bodies/submit7702Upgrade";

export const constructJobNameFromType = (jobType: JobType): string => {
  return `${jobType.charAt(0).toLowerCase()}${jobType.slice(1)}`;
};

type BodySchemaType =
  | typeof SetupCRAlbumBodySchema
  | typeof PurchaseTrackBodySchema
  | typeof deployCRContractBodySchema
  | typeof SetupCRTrackBodySchema
  | typeof PurchaseCosignTokenBodySchema
  | typeof FundArweaveBodySchema
  | typeof withdrawUSDCBodySchema
  | typeof distributeSplitsBodySchema
  | typeof UpdateCRReferralRewardBodySchema
  | typeof Submit7702UpgradeBodySchema;

export type EngineJobData =
  | PurchaseTrackJobData
  | DeployCRContractJobData
  | SetupCRAlbumJobData
  | SetupCRTrackJobData
  | PurchaseCosignTokenJobData
  | FundArweaveJobData
  | WithdrawUSDCJobData
  | DistributeSplitsJobData
  | UpdateCRReferralRewardJobData;

type CreateEngineEndpointParams<
  T extends BodySchemaType,
  J extends EngineJobData,
> = {
  route: string;
  queue: Queue;
  jobType: JobType;
  bodySchema: T;
  summary: string;
  artistOrLabelCheck: boolean;
  description: string;
  jobDataBuilder: (
    body: Static<T>,
  ) => Omit<J, "userId" | "uuid" | "bearerEncrypted">;
};

type AuthenticationMethod = (params: AuthParams) =>
  | {
      error: string;
    }
  | undefined;

/**
 * creates a new endpoint, for a bullmq queue/worker
 * */
export const createEngineEndpoint = <
  T extends BodySchemaType,
  J extends EngineJobData,
>({
  route,
  queue,
  jobType,
  bodySchema,
  summary,
  description,
  jobDataBuilder,
  artistOrLabelCheck = true,
}: CreateEngineEndpointParams<T, J>) => {
  type Body = Static<T>;

  // "parameters" for the endpoint, "settable" by various functions attached to the return type
  let bodyTransformer: (body: Static<T>) => void;
  let authenticationMethod: AuthenticationMethod = authenticate;
  let needsJWTAuthentication = true;

  const fullJobDataBuilder = async (
    _jobId: string,
    userId: string,
    body: Static<T>,
    authorization?: string,
  ): Promise<J> => {
    const jobData = {
      ...jobDataBuilder(body),
      userId: userId,
      uuid: body.uuid,
    };

    if (!needsJWTAuthentication) {
      return jobData as J;
    }

    if (!authorization) {
      throw new Error("Missing authorization header");
    }

    const bearerToken = authorization?.split(" ")[1];
    const jwt = encryptString(bearerToken);

    // attach JWT to the job data
    return {
      ...jobData,
      bearerEncrypted: jwt,
    } as J;
  };

  const endpoint = (app: Elysia) =>
    app
      .derive(() => ({
        user: {} as {
          id: string;
          isAdmin: boolean;
        },
      }))
      .post(
        route,
        async ({ body, set, headers, user }) => {
          const authError = authenticationMethod({
            headers,
            set,
            artistOrLabelCheck,
            user,
          });
          if (authError) {
            set.status = 403;
            return {
              error: authError.error,
            };
          }
          const response = await handleUploadJob<Body>({
            authorization: headers.authorization as string,
            queue: queue,
            jobType,
            jobName: constructJobNameFromType(jobType),
            body: body as Body,
            user,
            useDeterministicJobId: true,
            constructJobData: fullJobDataBuilder,
          });

          if (response.error) {
            const { status, message, code } = response.error;
            set.status = status;
            return {
              error: message,
              errorCode: code,
            };
          }
          return response.data;
        },
        {
          transform({ body }) {
            if (bodyTransformer) {
              bodyTransformer(body as Body);
            }
          },
          body: bodySchema,
          response: JOB_ROUTE_RESPONSE,
          detail: {
            summary,
            description,
            responses: JOB_ROUTE_RESPONSE_DETAIL,
          },
        },
      );

  type Transformer = (x: Static<T>) => void;
  type EngineEndpoint = typeof endpoint & {
    transform: (x: Transformer) => EngineEndpoint;
    authenticate: (x: AuthenticationMethod) => EngineEndpoint;
  };

  /**
   * adds a body transformer to the endpoint
   * @param transformer - mutating function for the body of a request
   * @returns this endpoint with a transformer attached
   * */
  (endpoint as EngineEndpoint).transform = (transformer: Transformer) => {
    bodyTransformer = transformer;
    return endpoint as EngineEndpoint;
  };

  /**
   * adds an alternate authentication method to the endpoint, revoking the standard JWT method
   * @param authMethod - a new authentication method to use for this endpoint
   * @returns this endpoint with a new authentication method attached
   * @example endpoint.authenticate(stripeAuthenticationMethod)
   * */
  (endpoint as EngineEndpoint).authenticate = (
    authMethod: AuthenticationMethod,
  ) => {
    authenticationMethod = (params: AuthParams) => {
      // first call authenticate to parse the jwt and store results in the params.user
      authenticate(params);
      return authMethod(params);
    };
    needsJWTAuthentication = false;
    return endpoint as EngineEndpoint;
  };

  return endpoint as EngineEndpoint;
};
