import { Dispatch, SetStateAction } from "react";

export type Pagination = {
  page?: number;
  limit?: number;
  offset?: number;
  setPage?: Dispatch<SetStateAction<number>>;
  setLimit?: Dispatch<SetStateAction<number>>;
  setOffset?: Dispatch<SetStateAction<number>>;
  handleLoadMore?: () => void;
};
