// Components
import { Box } from "theme-ui";
import {
  StyledAboutLink,
  StyledFeatureContainer,
  StyledDownArrow,
} from "./styles";
import Navigation from "./components/Navigation";
import Feature from "./components/Feature";
import Content from "./components/Content";
import Spinner from "@/components/Spinner";
import Head from "next/head";

// Hooks
import { useContext, useEffect, useState, useCallback } from "react";
import useMusicPlayer from "@/hooks/useMusicPlayer";

// Store
import { UserContext } from "@/store";

// Constants
import {
  CATALOG_ALT_DESCRIPTION,
  CATALOG_DEFAULT_DESCRIPTION,
} from "@/constants/catalog";
import {
  MARKETPLACE_URL,
  CATALOG_DISCORD_URL,
  ARTIST_SUBMISSIONS_URL,
  CURATOR_SUBMISSIONS_URL,
  CATALOG_TWITTER_URL,
  CATALOG_TWITTER_HANDLE,
  CATALOG_OG_IMAGE,
} from "@/constants/links";

// Types
import { UserContextType } from "@/types/store";
import { NavTypes, RecordFilterTypes, SortTypes } from "@/types/enums/nav";
import { Tracks } from "@/types/__generated__/hasura/types";

// Catalog console.log vibes
const isBrowser = typeof window !== "undefined";
if (isBrowser) {
  console.log(
    "%c"
      .concat(
        `\n`,
        `
         .aMMMb  .aMMMb dMMMMMMP .aMMMb  dMP    .aMMMb  .aMMMMP 
        dMP"VMP dMP"dMP   dMP   dMP"dMP dMP    dMP"dMP dMP"     
       dMP     dMMMMMP   dMP   dMMMMMP dMP    dMP dMP dMP MMP"  
      dMP.aMP dMP dMP   dMP   dMP dMP dMP    dMP.aMP dMP.dMP    
      VMMMP" dMP dMP   dMP   dMP dMP dMMMMMP VMMMP"  VMMMP"    
        `,
        "\n",
      )
      .concat("Catalog Records Inc.", "\n\n")
      .concat("home:           https://catalog.works", "\n")
      .concat("blog:           https://notes.catalog.works", "\n")
      .concat("FAQ:            https://catalog.wtf", "\n")
      .concat("careers:        https://jobs.catalog.community", "\n"),
    (() => {
      const e = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "#F7F8F8"
        : "#282A30";
      return "\n  font-family: monospace;\n  color: ".concat(e, ";\n  ");
    })(),
  );
}

const Home = () => {
  const [nav, setNav] = useState<NavTypes>(NavTypes.RECORDS);
  const [filter, setFilter] = useState<RecordFilterTypes>(
    RecordFilterTypes.ALL,
  );
  const [sorting, setSorting] = useState<SortTypes>(SortTypes.LATEST);
  const [featuredTrack, setFeaturedTrack] = useState<Tracks>(null);
  const [tracks, setTracks] = useState<Tracks[]>([]);
  const [userState] = useContext<UserContextType>(UserContext);
  const { isMobile } = userState;

  useEffect(() => {
    switch (nav) {
      case NavTypes.ARTISTS:
        return setFilter(RecordFilterTypes.ALL);
    }
  }, [nav]);

  const {
    playing,
    trackLoading,
    timeElapsed,
    playerTrack,
    handlePlayPauseToggle,
  } = useMusicPlayer(featuredTrack, tracks);

  const featureRandomTrack = useCallback((t: Tracks[]) => {
    const random = Math.floor(Math.random() * (t.length + 1));
    setFeaturedTrack(t[random]);
  }, []);

  useEffect(() => {
    if (tracks) {
      if (tracks.length && !playerTrack?.id && !featuredTrack) {
        featureRandomTrack(tracks);
      } else if (playerTrack.id && playerTrack.id !== featuredTrack?.id) {
        setFeaturedTrack(playerTrack);
      }
    }
  }, [featureRandomTrack, featuredTrack, playerTrack, tracks]);

  const title = "Catalog";

  const html = {
    "@context": "https://schema.org/",
    "@type": "WebSite",
    name: title,
    description: CATALOG_DEFAULT_DESCRIPTION,
    image:
      "https://pbs.twimg.com/profile_images/1431365062644559872/fG7Qhubu_400x400.jpg",
    url: MARKETPLACE_URL,
    sameAs: [
      CATALOG_TWITTER_URL,
      CATALOG_DISCORD_URL,
      ARTIST_SUBMISSIONS_URL,
      CURATOR_SUBMISSIONS_URL,
    ],
  };

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={CATALOG_ALT_DESCRIPTION} key="desc" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(html) }}
          key="home-jsonld"
        />
        <meta property="og:site_name" content="Catalog" key="site_name" />
        <meta property="og:title" content="Catalog" key="title" />
        <meta
          property="og:description"
          content={CATALOG_DEFAULT_DESCRIPTION}
          key="description"
        />
        <meta property="og:image" content={CATALOG_OG_IMAGE} key="image" />
        <meta property="og:url" content={MARKETPLACE_URL} key="url" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Catalog" />
        <meta
          name="twitter:description"
          content={CATALOG_DEFAULT_DESCRIPTION}
        />
        <meta name="twitter:image" content={CATALOG_OG_IMAGE} />
        <meta name="twitter:url" content={MARKETPLACE_URL} />
        <meta name="twitter:site" content={CATALOG_TWITTER_HANDLE} />
      </Head>

      <Box sx={{ width: "100vw", mx: "auto" }}>
        {!userState?.isMobile && <StyledAboutLink />}
        <StyledFeatureContainer>
          {featuredTrack ? (
            <Feature
              track={featuredTrack}
              playing={playing}
              trackLoading={trackLoading}
              timeElapsed={timeElapsed}
              handlePlayPauseToggle={handlePlayPauseToggle}
            />
          ) : (
            <Spinner size={50} />
          )}
          <StyledDownArrow />
        </StyledFeatureContainer>
        <Navigation
          isMobile={isMobile}
          nav={nav}
          filter={filter}
          sorting={sorting}
          setNav={setNav}
          setFilter={setFilter}
          setSorting={setSorting}
        />
        <Content
          nav={nav}
          filter={filter}
          sorting={sorting}
          setTracks={setTracks}
          isMobile={isMobile}
        />
      </Box>
    </>
  );
};

export default Home;
