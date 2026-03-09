// utils for querying catalog subgraph
import * as Sentry from "@sentry/nextjs";

import { querySquidwardForCnft } from "@/utils/services";
import {
  GetCnftByContentHashDocument,
  GetCnftByContentHashQuery,
} from "@/types/__generated__/hasura/types";

export const getCnftByContentHash = async (
  contentHash: string,
): Promise<GetCnftByContentHashQuery["squidward_"]["cnft"][0] | null> => {
  try {
    let attempts = 360;
    while (attempts > 0) {
      const response: GetCnftByContentHashQuery = await querySquidwardForCnft(
        GetCnftByContentHashDocument,
        {
          contentHash,
        },
      );
      if (response.squidward_.cnft.length === 0) {
        attempts--;
        await new Promise((resolve) => setTimeout(resolve, 2500));
      } else {
        return response.squidward_.cnft[0];
      }
    }
    throw new Error(`no NFT found for content hash: ${contentHash}`);
  } catch (err) {
    Sentry.captureException(err);
    throw err;
  }
};
