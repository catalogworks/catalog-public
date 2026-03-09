// Components
import Head from "next/head";
import PlaylistPage from "@/components/Pages/Playlists/PlaylistDetail";

// Utils
import { makeGqlRequest } from "@/utils/services";
import { getPlaylistJsonLd } from "@/utils/seo";
import { getIpfsUri } from "@/utils/ipfs";

// Constants
import { MARKETPLACE_URL, CATALOG_TWITTER_HANDLE } from "@/constants/links";
import { ALBUM, EP } from "@/constants/playlist";

// Types
import { Playlists } from "@/types/__generated__/hasura/types";

// GQL
import { GET_PLAYLIST_BY_ID } from "@/gql/queries";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

const PlaylistDetailPage = ({ playlist }: { playlist: Playlists }) => {
  const renderMetaTags = () => {
    if (!playlist) {
      return (
        <Head>
          <meta name="robots" content="noindex" />
        </Head>
      );
    }

    const {
      title: playlistTitle,
      description: playlistDescription,
      type: playlistType,
      creator,
    } = playlist;

    const type = playlistType !== EP ? playlistType.toLowerCase() : "EP";

    const title =
      playlistTitle +
      ` - a${[ALBUM, EP].includes(playlistType) ? "n" : ""} ` +
      type +
      " by " +
      creator.name;

    const description = !playlistDescription
      ? "💽"
      : playlistDescription.length > 50
        ? playlistDescription.substring(0, 50) + "..."
        : playlistDescription;

    const url = MARKETPLACE_URL + "playlists/" + playlist.id;
    const image = getIpfsUri(playlist.ipfs_hash_cover_img);
    const __html = getPlaylistJsonLd(playlist, title, url);

    return (
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} key="desc" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html }}
          key="playlist-jsonld"
        />
        <meta property="og:site_name" content="Catalog" key="site_name" />
        <meta property="og:title" content={title} key="title" />
        <meta
          property="og:description"
          content={description}
          key="description"
        />
        <meta property="og:image" content={image} key="image" />
        <meta property="og:url" content={url} key="url" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={image} />
        <meta name="twitter:url" content={url} />
        <meta name="twitter:site" content={CATALOG_TWITTER_HANDLE} />
      </Head>
    );
  };

  return (
    <>
      {renderMetaTags()}
      <PlaylistPage />
    </>
  );
};

export const getStaticPaths = async () => {
  return {
    paths: [],
    fallback: "blocking",
  };
};

type Params = {
  params: { playlistId: string };
};

export async function getStaticProps({ params }: Params) {
  const { playlistId } = params;

  if (!playlistId) {
    return {
      props: {},
      notFound: true,
    };
  }
  try {
    const { playlists_by_pk: playlist } = await makeGqlRequest(
      GET_PLAYLIST_BY_ID,
      {
        playlistId,
        chainsToIgnore: [BASE, BASE_SEPOLIA]
      },
    );
    if (!playlist) {
      return {
        props: {},
        notFound: false,
      };
    }
    return {
      props: { playlist },
      notFound: false,
    };
  } catch (err) {
    return {
      props: {},
      notFound: true,
    };
  }
}

export default PlaylistDetailPage;
