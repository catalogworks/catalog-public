// Components
import ProfilePage from "@/components/Pages/Profile";
import Head from "next/head";

// Utils
import { getProfileMetaData } from "@/utils/seo";
import { getUserProfileById } from "@/utils/api/user";
import { dehydrate, QueryClient } from "@tanstack/react-query";
import { userProfileTabCountFetcher } from "@/actions/fetchers";

// Constants
import { MARKETPLACE_URL, CATALOG_TWITTER_HANDLE } from "@/constants/links";

// Types
import type { Users } from "@/types/__generated__/hasura/types";

type ProfileProps = {
  user: Users;
  isGhost: boolean;
  ghostId?: string;
};

const Profile = ({ user, isGhost, ghostId }: ProfileProps) => {
  const id = user?.id || ghostId;
  const route = MARKETPLACE_URL + "id/" + id;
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
  params: { id: string };
};

export async function getStaticProps({ params }: Params) {
  const queryClient = new QueryClient();
  const id = params.id.toLowerCase();

  try {
    const user = await getUserProfileById(id);
    await queryClient.prefetchQuery(
      ["GetUserProfileTabCount", id],
      userProfileTabCountFetcher,
    );
    if (!user) {
      return {
        props: {
          user: null,
          isGhost: true,
          ghostId: id,
          dehyratedState: dehydrate(queryClient),
        },
        notFound: false,
        revalidate: 10,
      };
    }
    return {
      props: {
        user,
        isGhost: false,
        ghostId: id,
        dehydratedState: dehydrate(queryClient),
      },
      notFound: false,
      revalidate: 10,
    };
  } catch (err) {
    console.error(err);
    return {
      props: {
        user: null,
        isGhost: false,
        ghostId: id,
        dehydratedState: dehydrate(queryClient),
      },
      revalidate: 10,
      notFound: true,
    };
  }
}

export default Profile;
