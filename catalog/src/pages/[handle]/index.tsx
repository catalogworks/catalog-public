// Components
import Head from "next/head";
import ProfilePage from "@/components/Pages/Profile";

// Utils
import { getProfileMetaData } from "@/utils/seo";
import { getUserByHandleOrId } from "@/utils/api/user";
import { dehydrate, QueryClient } from "@tanstack/react-query";
import { userProfileTabCountFetcher } from "@/actions/fetchers";

// Constants
import { MARKETPLACE_URL, CATALOG_TWITTER_HANDLE } from "@/constants/links";

// Types
import { Users } from "@/types/__generated__/hasura/types";

type ProfileProps = {
  user: Users;
  isGhost: boolean;
  ghostId?: string;
};

const Profile = ({ user, isGhost, ghostId }: ProfileProps) => {
  const id = user?.id || ghostId;
  const route = MARKETPLACE_URL + (user?.handle ? user.handle : id);
  const { title, description, url, avatar, __html } = getProfileMetaData(
    user,
    id,
    route,
  );

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} key="desc" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html }}
          key="profile-jsonld"
        />
        <meta property="og:site_name" content="Catalog" key="site_name" />
        <meta property="og:title" content={title} key="title" />
        <meta
          property="og:description"
          content={description}
          key="description"
        />
        <meta property="og:image" content={avatar} key="image" />
        <meta property="og:url" content={url} key="url" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={avatar} />
        <meta name="twitter:url" content={url} />
        <meta name="twitter:site" content={CATALOG_TWITTER_HANDLE} />
      </Head>
      <ProfilePage foundProfile={user} isGhost={isGhost} ghostId={ghostId} />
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
  params: { handle: string };
};

export async function getStaticProps({ params }: Params) {
  const queryClient = new QueryClient();
  const handleOrId = params.handle.toLowerCase();

  try {
    const user = await getUserByHandleOrId(handleOrId);
    await queryClient.prefetchQuery(
      ["GetUserProfileTabCount", user?.id || handleOrId],
      userProfileTabCountFetcher,
    );

    // if "handle" in URL is a wallet address but there's no profile, it's a ghost
    if (handleOrId.length === 42 && handleOrId.slice(0, 2) === "0x" && !user) {
      return {
        props: {
          user: null,
          isGhost: true,
          ghostId: handleOrId,
          dehydratedState: dehydrate(queryClient),
        },
        notFound: false,
        revalidate: 10,
      };
    } else if (!user) {
      return {
        props: { dehydratedState: dehydrate(queryClient) },
        notFound: true,
        revalidate: 3,
      };
    } else {
      return {
        props: { user, poop: "pee", dehydratedState: dehydrate(queryClient) },
        notFound: false,
        revalidate: 3,
      };
    }
  } catch (err) {
    return {
      props: { dehydratedState: dehydrate(queryClient) },
      revalidate: 3,
      notFound: true,
    };
  }
}

export default Profile;
