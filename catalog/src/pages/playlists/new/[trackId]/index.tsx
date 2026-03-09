import CreatePlaylist from "@/components/Pages/Playlists/CreatePlaylist";

// GQL
import { makeGqlRequest } from "@/utils/services";
import { GET_TRACK_BY_ID } from "@/gql/queries";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

const CreatePlaylistPage = ({ track }) => <CreatePlaylist track={track} />;

export const getStaticPaths = async () => {
  return {
    paths: [],
    fallback: "blocking",
  };
};

const CHAINS_TO_IGNORE = [BASE, BASE_SEPOLIA];
export async function getStaticProps({ params }) {
  const { trackId } = params;
  // TODO - stopgap measure - for some reason homepage is triggering this getSTaticProps - we need to find out why
  if (!trackId) {
    return {
      props: {},
      notFound: true,
      // revalidate: 100
    };
  }
  try {
    const { tracks_by_pk: track } = await makeGqlRequest(GET_TRACK_BY_ID, {
      trackId,
    });
    if (!track || track.private || CHAINS_TO_IGNORE.includes(track.chain_id)) {
      return {
        props: {},
        notFound: true,
        // revalidate: 100
      };
    }
    return {
      props: { track },
      notFound: false,
      // revalidate: 100
    };
  } catch (err) {
    return {
      props: {},
      // revalidate: 100,
      notFound: true,
    };
  }
}

export default CreatePlaylistPage;
