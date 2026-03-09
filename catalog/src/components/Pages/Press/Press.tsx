// Components
import { Grid } from "theme-ui";
import Head from "next/head";
import dynamic from "next/dynamic";
import YourUploads from "./YourUploads";
import Spinner from "@/components/Spinner";
import SwitchTransition from "@/components/transitions/SwitchTransition";

// Hooks
import { useContext, useEffect, useMemo, useState } from "react";

// Context
import { UserContext } from "store";

// GQL
import { GET_ALL_TRACKS_BY_ARTIST_ID, GET_USER_UPLOADS } from "@/gql/queries";
import { DELETE_UPLOADS_BY_CONTENT_HASH } from "@/gql/mutations";
import { makeGqlRequest } from "@/utils/services";

// Actions
import {
  findUploadsThatHaveTriedToBeMinted,
  getPendingUploadJobs,
} from "@/actions/tracks";
import { findUploadsWithPotentialMints } from "@/utils/upload";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

const UploadDetail = dynamic(() => import("./UploadDetail/UploadDetail"), {
  ssr: false,
  loading: () => (
    <Grid variant="fullscreen">
      <Spinner />
    </Grid>
  ),
});

const Press = () => {
  const [uploadJobs, setUploadJobs] = useState([]);
  const [upload, setUpload] = useState(null);

  const [userState] = useContext(UserContext);
  const { user } = userState;
  const variables = { artistId: user.id };

  const queryClient = useQueryClient();
  const uploadsQuery = useQuery(
    ["uploads", user.id],
    async () => {
      const response = await makeGqlRequest(GET_USER_UPLOADS, {
        artistId: user.id,
      });
      const tracksResponse = await makeGqlRequest(GET_ALL_TRACKS_BY_ARTIST_ID, {
        artistId: user.id,
        chainsToIgnore: [BASE, BASE_SEPOLIA]
      });

      let uploads = response.uploads;
      const tracks = tracksResponse.tracks;
      const unmintedTracks = tracks.filter((track) => !track.nft_id);

      const uploadsToDelete = uploads.filter((upload) =>
        tracks.some(
          (track) =>
            track.nft_id && track.nft_content_hash === upload.content_hash,
        ),
      );

      if (uploadsToDelete.length > 0) {
        const contentHashesToDelete = uploadsToDelete.map(
          (upload) => upload.content_hash,
        );
        await makeGqlRequest(DELETE_UPLOADS_BY_CONTENT_HASH, {
          contentHashes: contentHashesToDelete,
        });

        // Re-fetch or manually adjust the uploads list post-deletion
        uploads = uploads.filter(
          (upload) => !contentHashesToDelete.includes(upload.content_hash),
        );
      }

      return { uploads, unmintedTracks };
    },
    {
      enabled: !!user.id,
    },
  );

  const { data, isLoading, error } = uploadsQuery;
  const uploads = data?.uploads ?? [];
  const unmintedTracks = data?.unmintedTracks ?? [];

  const uploadContentHashesWhichHaveTriedToBeMinted = useMemo(() => {
    return findUploadsThatHaveTriedToBeMinted(uploads, unmintedTracks);
  }, [unmintedTracks, uploads]);

  const fetchPendingUploads = async () => {
    const uploadJobs = await getPendingUploadJobs(user.id);
    let returnJobs;

    if (uploadJobs.length) {
      returnJobs = uploadJobs.map((job) => {
        return {
          trackTitle: job.data.title,
          contentHash: job.data.contentHash,
          status: job.status,
          progress: job.progress,
          id: job.id,
          artistId: job.data.userId,
          slug: job.data.slug,
        };
      });

      return returnJobs;
    } else {
      return [];
    }
  };

  const pendingUploadsQuery = useQuery(
    ["pendingUploads", user.id],
    fetchPendingUploads,
    {
      enabled: !!user.id,
    },
  );

  const {
    data: pendingUploads,
    error: pendingUploadsError,
    isLoading: pendingUploadsLoading,
  } = pendingUploadsQuery;

  useEffect(() => {
    if (!user.id) {return;}

    if (pendingUploads && pendingUploads.length > 0) {
      setUploadJobs(pendingUploads);
    }

    if (pendingUploads && pendingUploads.length === 0) {
      queryClient.invalidateQueries(["uploads", user.id]);
    }
  }, [user.id, queryClient, pendingUploads]);

  useEffect(() => {
    if (uploads.length && !!upload) {
      setUpload(uploads.find((u) => u.id === upload.id));
    }
  }, [upload, uploads]);

  useEffect(() => {
    if (uploadContentHashesWhichHaveTriedToBeMinted.length) {
      findUploadsWithPotentialMints(
        uploadContentHashesWhichHaveTriedToBeMinted,
      ).then((nft_ids) => {
        if (nft_ids.length) {
          queryClient.invalidateQueries(["uploads", user.id]);
        }
      });
    }
  }, [uploadContentHashesWhichHaveTriedToBeMinted, queryClient, user.id]);

  return (
    <>
      <Head>
        <title>Press a record</title>
        <meta name="robots" content="noindex" />
      </Head>
      <SwitchTransition tKey={upload}>
        {upload ? (
          <UploadDetail
            upload={upload}
            goBack={() => setUpload(null)}
            fetchUploads={() =>
              queryClient.invalidateQueries(["uploads", user.id])
            }
          />
        ) : (
          <YourUploads
            uploads={uploads}
            uploadsLoading={isLoading}
            pendingUploadsLoading={pendingUploadsLoading}
            uploadsError={error}
            pendingUploadsError={pendingUploadsError}
            setUpload={setUpload}
            pendingUploads={pendingUploads}
            setPendingUploads={setUploadJobs}
          />
        )}
      </SwitchTransition>
    </>
  );
};

export default Press;
