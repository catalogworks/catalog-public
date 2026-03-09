import React from "react";

// Components
import { Box } from "theme-ui";
import SwitchTransition from "@/components/transitions/SwitchTransition";
import Header from "./Header";
import WindDownBanner from "@/components/WindDownBanner";
import Player from "./Player";
import Head from "next/head";

// Hooks
import { useRouter } from "next/router";
import { useMemo } from "react";

// Constants
import { CATALOG_DEFAULT_DESCRIPTION } from "@/constants/catalog";
import {
  MARKETPLACE_URL,
  CATALOG_TWITTER_HANDLE,
  CATALOG_OG_IMAGE,
} from "@/constants/links";

type LayoutProps = {
  children: React.ReactNode;
};

const Layout = ({ children }: LayoutProps) => {
  const router = useRouter();
  const path = useMemo<string>(() => router.pathname, [router.pathname]);
  const onHomePage = useMemo<boolean>(() => path === "/", [path]);

  return (
    <>
      <Head>
        <title>Catalog</title>
        <link rel="shortcut icon" href="/assets/catalog-mm-favicon.png" />
        <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" />
        <meta property="og:title" content="Catalog" key="title" />
        <meta property="og:site_name" content="Catalog" key="site_name" />
        <meta property="og:url" content="https://catalog.works" key="url" />
        <meta
          property="og:description"
          content={CATALOG_DEFAULT_DESCRIPTION}
          key="description"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content={MARKETPLACE_URL} />
        <meta name="twitter:handle" content={CATALOG_TWITTER_HANDLE} />
        <meta name="twitter:image" content={CATALOG_OG_IMAGE} />
        <meta name="robots" content="index, follow" />
      </Head>

      <Header />
      <WindDownBanner />

      <SwitchTransition
        tKey={path}
        speed={150}
        onEnter={() => window.scrollTo(0, 0)}
      >
        <Box
          sx={{
            mx: "auto",
            pt: !onHomePage && "50px",
            position: "absolute",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100%",
          }}
        >
          {children}
        </Box>
      </SwitchTransition>

      <Player />
    </>
  );
};

export default Layout;
