import { Dispatch, SetStateAction } from "react";
import {
  GetTokensForAllRecordsDocument,
  GetTokensForAllRecordsQuery,
  GetTokensForAuctionsDocument,
  GetTokensForAuctionsQuery,
  GetTokensForBuyNowDocument,
  GetTokensForBuyNowQuery,
  Tracks,
} from "./__generated__/hasura/types";
import { SortTypes } from "./enums/nav";

export type HomepageTokensQuery =
  | GetTokensForAllRecordsQuery
  | GetTokensForAuctionsQuery
  | GetTokensForBuyNowQuery;
export type HomepageQueryDocument =
  | typeof GetTokensForAllRecordsDocument
  | typeof GetTokensForAuctionsDocument
  | typeof GetTokensForBuyNowDocument;

export type HomepageRecordsProps = {
  setParentTracks: Dispatch<SetStateAction<Tracks[]>>;
  handleAddTrackToPlaylistClick: (track: Tracks) => void;
  user: UserDetail;
  sorting: SortTypes;
};
