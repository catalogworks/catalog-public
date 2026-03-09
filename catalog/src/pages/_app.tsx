import Router from "next/router";
import NProgress from "nprogress";
import { ThemeProvider } from "theme-ui";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { OverlayProvider } from "@react-aria/overlays";
import mixpanel from "mixpanel-browser";
import { http, createConfig, WagmiProvider } from "wagmi";
import { localhost, mainnet } from "wagmi/chains";
import { injected, coinbaseWallet, walletConnect } from "wagmi/connectors";
import {
  QueryClient,
  QueryClientProvider,
  Hydrate,
} from "@tanstack/react-query";
import Layout from "@/components/Layout";
import AuthMiddleware from "@/components/AuthMiddleware";
import ProtectRoute from "@/components/ProtectRoute";
import { Store } from "@/store";
import theme from "@/utils/theme";
import "../../styles/nprogress.css";
import "../../styles/globals.scss";
import "../../styles/animations.scss";

Router.events.on("routeChangeStart", () => NProgress.start());
Router.events.on("routeChangeComplete", () => NProgress.done());
Router.events.on("routeChangeError", () => NProgress.done());

mixpanel.init("a6beafb7e33e4a6fd1afe6db0a1b4718", {
  debug: process.env.NODE_ENV !== "production",
  persistence: "localStorage",
});

const connectors = [
  injected(),
  coinbaseWallet({
    appName: "Catalog",
    appLogoUrl: "/assets/icons/logo.svg",
    darkMode: true,
  }),
  walletConnect({
    showQrModal: true,
    projectId: process.env.WALLETCONNECT_PROJECT_ID,
    metadata: {
      name: "Catalog",
      description: "It's time to free music",
      url: "https://beta.catalog.works",
      icons: ["/assets/icons/logo.svg"],
    },
    qrModalOptions: {
      themeVariables: {
        "--wcm-z-index": "13100",
      },
    },
  }),
];

export const wagmiConfig = createConfig({
  chains:
    process.env.NODE_ENV === "production" ? [mainnet] : [mainnet, localhost],
  connectors,
  transports: {
    [mainnet.id]: http(
      `https://mainnet.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
    ),
    [localhost.id]: http("http://localhost:8545"),
  },
});

function MyApp({ Component, pageProps }) {
  mixpanel.track("Page View");
  const queryClient = new QueryClient();
  return (
    <WagmiProvider config={wagmiConfig}>
      {/* @ts-ignore */}
      <ThemeProvider theme={theme}>
        <DndProvider backend={HTML5Backend}>
          <QueryClientProvider client={queryClient}>
            <Hydrate state={pageProps.dehydratedState}>
              <Store>
                <OverlayProvider>
                  <AuthMiddleware>
                    <Layout>
                      <ProtectRoute>
                        <Component {...pageProps} />
                      </ProtectRoute>
                    </Layout>
                  </AuthMiddleware>
                </OverlayProvider>
              </Store>
            </Hydrate>
          </QueryClientProvider>
        </DndProvider>
      </ThemeProvider>
    </WagmiProvider>
  );
}

export default MyApp;
