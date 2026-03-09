/**
 * Split Correction Backfill Script
 *
 * This script corrects on-chain splits data for releases where user IDs have changed.
 *
 * Assumes:
 * - Affected user rows have had their ID changed to the correct one
 * - Any release_collaborators / collaborators are already updated to the correct ones
 *
 * This script will:
 * 1. Update the `splits_creation` table `splits` column, replacing fake artist IDs with new artist IDs
 * 2. Recreate on-chain splits with the same configuration but new artist IDs
 * 3. Update the `tokenFundsRecipient` & `albumFundsRecipient` with the new split addresses
 * 4. Regenerate deterministic addresses for off-chain splits
 */

import type { Address } from "viem";
import type { SplitsCreation } from "../src/types/splits";
import { EntityType, type ReleasesResponse, type UserMigration } from "./types";
import { getExistingReleases } from "./queries";
import { getReleaseToFix } from "./queries";
import {
  constructCorrectedSplitCreation,
  executeBackfillTransaction,
  prepareOnchainTransactions,
} from "./splitCorrection";
import type { SupportedChainId } from "../src/types/chains";
import { updateSplitForRelease, updateSplitForTrack } from "./mutations";
import { base } from "viem/chains";

interface SplitToStore {
  previousSplitAddress: Address;
  previousSplit: SplitsCreation;
  split: SplitsCreation;
  type: EntityType;
  id: string;
}
/**
 * Corrects splits and on-chain data for a given release
 * @param releaseId ID of the release to correct
 * @param userMigration Mapping from old to new user IDs
 * @param dryRun If true, doesn't execute actual changes
 */
export const correctRelease = async (
  releaseId: string,
  userMigration: UserMigration,
  dryRun = true,
) => {
  console.log(`Processing release: ${releaseId}`);

  // Step 1: Fetch the release with split data
  const release = await getReleaseToFix(releaseId);

  if (!release) {
    console.error("No release found for id=%s", releaseId);
    return;
  }

  console.log("Release payout address: %s", release.payout_address);

  // Check if the release has split data
  const existingSplitCreation = release.splits;
  if (!existingSplitCreation) {
    console.warn(
      "No split found for release_id=%s, title=%s, payout=%s, creator=%s",
      releaseId,
      release.title,
      release.payout_address,
      release.creator.id,
    );
    if (release.payout_address === release.creator.id) {
      console.log(
        "this okay because they payout_address === release.creator_id",
      );
    } else {
      if (release.chain_id === base.id) {
        throw new Error(
          "this is not right because the payout_address doesnt match release.creator_id!!!",
        );
      } else {
        console.warn(
          "this is not right because the payout_address doesnt match release.creator_id!!!",
        );
        return;
      }
    }
    return;
  }

  const splitsToStore: SplitToStore[] = [];

  // Step 2: Construct corrected split creation for the release
  const newReleaseSplitCreation = await constructCorrectedSplitCreation(
    release.chain_id,
    existingSplitCreation,
    userMigration,
  );

  splitsToStore.push({
    previousSplitAddress: release.payout_address,
    previousSplit: existingSplitCreation,
    split: newReleaseSplitCreation,
    type: EntityType.RELEASE,
    id: releaseId,
  });

  // Find the creator's contract for this chain
  const crc = release.creator.cr_contracts.find(
    (x) => x.chain_id === release.chain_id,
  )?.contract_address;

  if (!crc) {
    throw new Error("No creator contract (CRC) found for this chain");
  }

  const trackIdsToEdit: string[] = [];
  const trackIdToPayout: { [x: string]: Address } = {};

  // Step 3: Correct splits for each track
  for (const track of release.tracks) {
    const trackSplit = track.track.splits;
    if (!trackSplit && release.tracks.length > 1) {
      console.warn(
        "Missing split for track: %s (ID: %s)",
        track.track.title,
        track.track.id,
      );
      continue;
    }

    const previousSplitAddress =
      trackSplit?.split_address ?? release.payout_address;

    // Create corrected split for the track
    if (release.tracks.length === 1) {
      // for Singles, the split for the release is the same as the split for the track
      splitsToStore.push({
        previousSplitAddress: release.payout_address,
        previousSplit: existingSplitCreation,
        split: newReleaseSplitCreation,
        type: EntityType.TRACK,
        id: track.track.id,
      });
      trackIdToPayout[track.track.id] = newReleaseSplitCreation.split_address;
    } else {
      const newTrackSplitCreation = await constructCorrectedSplitCreation(
        release.chain_id,
        trackSplit,
        userMigration,
      );

      splitsToStore.push({
        previousSplitAddress,
        previousSplit: trackSplit,
        split: newTrackSplitCreation,
        type: EntityType.TRACK,
        id: track.track.id,
      });
      trackIdToPayout[track.track.id] = newTrackSplitCreation.split_address;
    }

    trackIdsToEdit.push(track.track.id);
  }

  // Step 4: Prepare on-chain transactions to update the contract data
  const preparedOnchainTransactions = await prepareOnchainTransactions(
    release.album_id,
    release.chain_id as SupportedChainId,
    trackIdsToEdit,
    trackIdToPayout,
    release.creator.id as Address,
    crc,
    releaseId,
    newReleaseSplitCreation,
    splitsToStore.map((x) => x.split.split_address.toLowerCase() as Address), // payout addresses
  );

  console.log(
    "prepared onchain transactions=",
    preparedOnchainTransactions.multicalls,
  );

  console.log("splits to store=", splitsToStore);

  // Step 5: In a non-dry run, we execute the transactions and update the database
  if (!dryRun) {
    if (release.chain_id === base.id) {
      //console.warn("base not enabled yet");
      //return;
    }

    // 5A. update splits in db
    console.log("update database with new splits:", splitsToStore.length);
    for (let i = 0; i < splitsToStore.length; i++) {
      console.log("storing split=", splitsToStore[i]);
      if (splitsToStore[i].type === EntityType.RELEASE) {
        await updateSplitForRelease(
          releaseId,
          splitsToStore[i].split,
          splitsToStore[i].previousSplitAddress,
        );
      } else if (splitsToStore[i].type === EntityType.TRACK) {
        await updateSplitForTrack(
          splitsToStore[i].id,
          splitsToStore[i].split,
          splitsToStore[i].previousSplitAddress,
        );
      }
    }

    // 5B. for public releases, execute the transaction and save album_id / nft_id in release / tracks
    if (!release.is_hidden_by_artist) {
      await executeBackfillTransaction(preparedOnchainTransactions);
    } else {
      console.log("private so no need to execute backfill transaction");
    }
  }

  return { release, splitsToStore };
};

interface RunResults {
  splitsToStore: SplitToStore[];
  release: ReleasesResponse["releases"][0];
}

type MigrationFile = {
  originalUserId: Address;
  newUserId: Address;
  handle: string;
}[];

/**
 * Print help information
 */
const printHelp = () => {
  console.log(`
Split Correction Backfill Script

Usage:
  bun run scripts/backfill_broken_splits_3_04_25.ts [options]

Options:
  --originalUserId <address>   Original user ID (required)
  --newUserId <address>        New user ID (required)
  --dry-run <true|false>       Whether to run in dry-run mode (default: true)
  --help                       Show this help message

Example:
  bun run scripts/backfill_broken_splits_3_04_25.ts --originalUserId 0x123... --newUserId 0x456... --dry-run false
`);
};

/**
 * Parse command line arguments
 */
const parseArgs = (): {
  originalUserId?: string;
  newUserId?: string;
  dryRun: boolean;
  help: boolean;
} => {
  const args = process.argv.slice(2);
  const result = {
    originalUserId: undefined,
    newUserId: undefined,
    dryRun: true,
    help: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const nextArg = args[i + 1];

    if (arg === '--help') {
      result.help = true;
    } else if (arg === '--originalUserId' && nextArg && !nextArg.startsWith('--')) {
      result.originalUserId = nextArg.toLowerCase();
      i++;
    } else if (arg === '--newUserId' && nextArg && !nextArg.startsWith('--')) {
      result.newUserId = nextArg.toLowerCase();
      i++;
    } else if (arg === '--dry-run' && nextArg && !nextArg.startsWith('--')) {
      result.dryRun = nextArg.toLowerCase() === 'true';
      i++;
    }
  }

  return result;
};

/**
 * Main function to run the backfill process
 */
const main = async () => {
  // Parse command line arguments
  const args = parseArgs();
  
  // Show help if requested or if required args are missing
  if (args.help || !args.originalUserId || !args.newUserId) {
    printHelp();
    if (args.help) {
      return;
    }
    console.error("\nError: Both --originalUserId and --newUserId are required");
    process.exit(1);
  }

  console.log(`Running with options:
  - Original User ID: ${args.originalUserId}
  - New User ID: ${args.newUserId}
  - Dry Run: ${args.dryRun}
`);

  // Set up the migration mapping
  const contents: MigrationFile = [
    {
      originalUserId: args.originalUserId as Address,
      newUserId: args.newUserId as Address,
      handle: "user", // Not used for single-user migration
    },
  ];

  /*
   * NOTE: For multi-user migration from file, uncomment these lines
  const path = "./output-lowercase.json";
  const file = Bun.file(path);
  const contents: MigrationFile = await file.json();
  */

  // Create migration mapping from original to new user IDs
  const migration: UserMigration = {};
  for (const { originalUserId, newUserId } of contents) {
    migration[originalUserId] = newUserId;
  }

  // Get all user IDs that need correction
  const userIds = Object.values(migration);

  // Find all releases that need to be corrected
  const releases = await getExistingReleases(userIds);
  console.log(`Found ${releases.length} releases to process`);

  const results: RunResults[] = [];

  const path = `./backfill_results_${new Date().toISOString()}.json`;

  // Process the first 10 releases for testing
  // In production, you would process all releases
  const batchSize = Math.min(4, releases.length);
  for (let i = 0; i < Math.min(batchSize, releases.length); i++) {
    console.log(
      `Correcting release ${i + 1}/${batchSize}: ${releases[i].title} by ${
        releases[i].creator.handle
      }`,
    );

    try {
      const res = await correctRelease(releases[i].id, migration, args.dryRun);
      if (res) {
        results.push({
          release: releases[i],
          splitsToStore: res.splitsToStore,
        });
      }

      // after each run write the results
      await writeResults(path, results);
    } catch (e) {
      console.error(e);
      console.log("error while correcting release=", releases[i]);
      writeResults(path, results);
      return;
    }
  }
  writeResults(path, results);
};

const writeResults = async (path: string, results: RunResults[]) => {
  await Bun.write(path, JSON.stringify(results, null, 4));
};

// Execute the script
main();
