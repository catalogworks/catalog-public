// Components
import TrackDetailPage from "@/components/Pages/TrackDetail";
import Head from "next/head";

// GQL
import { GET_TRACK_BY_ID } from "@/gql/queries";

// Utils
import { getTrackDetailJsonLd } from "@/utils/seo";
import { makeGqlRequest } from "@/utils/services";
import { getIpfsUri } from "@/utils/ipfs";

// Constants
import { MARKETPLACE_URL, CATALOG_TWITTER_HANDLE } from "@/constants/links";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

const TrackDetail = ({ track }) => {
  const title = `${track.artist.name} - ${track.title}`;
  const description = track.description || "💽";
  const artworkUri = getIpfsUri(track.ipfs_hash_lossy_artwork);
  const audioUri = getIpfsUri(track.ipfs_hash_lossy_audio);
  const url = `${MARKETPLACE_URL}${track}/${track.id}`;
  const __html = getTrackDetailJsonLd(track, url);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} key="desc" />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
          dangerouslySetInnerHTML={{ __html }}
          key="trackdetail-jsonld"
        />
        <meta property="og:site_name" content="Catalog" key="site_name" />
        <meta property="og:title" content={title} key="title" />
        <meta
          property="og:description"
          content={description}
          key="description"
        />
        <meta property="og:image" content={artworkUri} key="image" />
        <meta property="og:url" content={url} key="url" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={artworkUri} />
        <meta name="twitter:url" content={url} />
        <meta name="twitter:site" content={CATALOG_TWITTER_HANDLE} />
        <meta property="og:type" content="music.song" key="type" />
        <meta property="og:audio" content={audioUri} key="audio" />
        <meta
          property="og:audio:secure_url"
          content={audioUri}
          key="audio:secure_url"
        />
        <meta property="og:audio:type" content="audio/mpeg" key="audio:type" />
        <meta
          property="music:preview_url:url"
          content={audioUri}
          key="music:preview_url:url"
        />
        <meta
          property="music:preview_url:secure_url"
          content={audioUri}
          key="music:preview_url:secure_url"
        />
        <meta
          property="music:preview_url:type"
          content="audio/mpeg"
          key="music:preview_url:type"
        />
        <meta property="og:audio:secure_url" content={audioUri} key="audio" />
        <meta property="og:audio:type" content="audio/mp3" key="audio:type" />
      </Head>
      <TrackDetailPage track={track} />
    </>
  );
};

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

export default TrackDetail;
