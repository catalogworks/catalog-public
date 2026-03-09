// Components
import { Box, Grid, Message } from "theme-ui";
import Spinner from "@/components/Spinner";
import UserItem from "./UserItem";
import InfiniteScroll from "react-infinite-scroll-component";

// GQL
import { GET_ALL_ARTISTS_WITH_TRACKS } from "@/gql/queries";

// Utils
import { makeGqlRequest } from "@/utils/services";
import { getOrderBy } from "@/utils/hasura";

// Hooks
import { useMemo, useState, useEffect } from "react";
import usePagination from "@/hooks/usePagination";
import { useQuery } from "@tanstack/react-query";

// Types
import {
  GetAllArtistsWithTracksQuery,
  Users_Order_By,
} from "@/types/__generated__/hasura/types";
type ArtistsProps = {
  sorting: string;
  filter: string;
};

// Fetcher
const artistsFetcher = async ({ queryKey }) => {
  const [query, limit, offset, orderBy] = queryKey;
  try {
    return await makeGqlRequest(query, { limit, offset, orderBy });
  } catch (error) {
    throw new Error(error);
  }
};

const Artists = ({ sorting, filter }: ArtistsProps) => {
  const [artists, setArtists] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // GQL Pagination
  const { page, setPage, limit, offset, handleLoadMore } = usePagination();
  const orderBy = useMemo<Users_Order_By>(
    () => getOrderBy("users", sorting),
    [sorting],
  );

  // Get artists data
  const { data: artistsData, error: fetchArtistsError } = useQuery(
    [GET_ALL_ARTISTS_WITH_TRACKS, limit, offset, orderBy],
    artistsFetcher,
  );

  const totalCount = useMemo<number>(() => {
    const inputArtistData = artistsData as GetAllArtistsWithTracksQuery;
    return inputArtistData?.users_aggregate?.aggregate?.count;
  }, [artistsData]);

  const hasMore = useMemo<boolean>(
    () => (totalCount && artists ? artists.length < totalCount : false),
    [artists, totalCount],
  );

  useEffect(() => {
    setIsLoading(true);
    setArtists([]);
    setPage(0);
  }, [sorting, setPage, filter]);

  // Set state
  useEffect(() => {
    const inputData = artistsData as GetAllArtistsWithTracksQuery;
    const _artists = inputData?.catalog_users ?? [];

    const newArtists = page === 0 ? _artists : [...artists, ..._artists];

    // Remove duplicates
    const uniqueArtists = Array.from(new Set(newArtists.map((a) => a.id))).map(
      (id) => newArtists.find((a) => a.id === id),
    );
    setArtists(uniqueArtists);
    setIsLoading(false);
  }, [artistsData, page]);

  const fullWidthSpinner = (
    <Box sx={{ width: "100%", textAlign: "center", mt: 5 }}>
      <Spinner />
    </Box>
  );
  return (
    <>
      {isLoading ? (
        fullWidthSpinner
      ) : (
        <InfiniteScroll
          dataLength={artists.length}
          next={handleLoadMore}
          hasMore={hasMore}
          loader={fullWidthSpinner}
        >
          <Grid columns={[2, 3, 4, 5]} gap={[5, 6, 6, 7]}>
            {fetchArtistsError && fetchArtistsError instanceof Error && (
              <Message variant="error">{fetchArtistsError.message}</Message>
            )}
            {artists?.map((artist) => (
              <UserItem user={artist} key={artist.id} />
            ))}
          </Grid>
        </InfiniteScroll>
      )}
    </>
  );
};
export default Artists;
