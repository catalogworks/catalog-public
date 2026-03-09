import { useState, useCallback, useEffect } from "react";
import { Pagination } from "@/types/pagination";

const LIMIT = 20;

const usePagination = (initLimit = LIMIT): Pagination => {
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(initLimit);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    setOffset(page * limit);
  }, [page, limit]);

  const handleLoadMore = useCallback(() => {
    setPage(page + 1);
  }, [page]);

  return { page, limit, offset, setPage, setLimit, setOffset, handleLoadMore };
};

export default usePagination;
