const { withSentryConfig } = require("@sentry/nextjs");

const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
];

const moduleExports = {
  turbopack: {},
  compiler: {
    styledComponents: true,
    emotion: true,
  },
  sentry: {
    hideSourceMaps: true,
    widenClientFileUpload: true,
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback.fn = false;
    }
    config.module.rules.push({
      test: /\.(graphql|gql)$/,
      exclude: /node_modules/,
      loader: "graphql-tag/loader",
    });
    return config;
  },
  images: {
    domains: [
      "assets.vercel.com",
      "avatars1.githubusercontent.com",
      "i1.sndcdn.com",
      "pbs.twimg.com",
      "64.media.tumblr.com",
      "catalogworks.b-cdn.net",
      "catalogworks1.b-cdn.net",
      "ipfs.filebase.io",
      "s3.filebase.com",
      "catalog-dev.s3.filebase.com",
      "catalog-prod.s3.filebase.com",
      "catalog.myfilebase.com",
    ],
  },
  env: {
    VERCEL_ENV: process.env.VERCEL_ENV,
    ETHERSCAN_URL: process.env.ETHERSCAN_URL,
    INFURA_PROJECT_ID: process.env.INFURA_PROJECT_ID,
    SHEETY_URL: process.env.SHEETY_URL,
    GQL_ENDPOINT: process.env.GQL_ENDPOINT,
    GQL_ENDPOINT_WS: process.env.GQL_ENDPOINT_WS,
    REST_API_URL: process.env.REST_API_URL,
    SMTP_HOST: process.env.SMTP_HOST,
    SENDER_ADDRESS: process.env.SENDER_ADDRESS,
    SMTP_PORT: process.env.SMTP_PORT,
    CATALOG_SAFE_ADDRESS: process.env.CATALOG_SAFE_ADDRESS,
    CATALOG_CONTRACT_ADDRESS: process.env.CATALOG_CONTRACT_ADDRESS,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    AUCTION_DURATION: process.env.AUCTION_DURATION,
    FILEBASE_BUCKET: process.env.FILEBASE_BUCKET,
    BULL_REDIS_ENDPOINT: process.env.BULL_REDIS_ENDPOINT,
    BULL_REDIS_PORT: process.env.BULL_REDIS_PORT,
    WALLETCONNECT_PROJECT_ID: process.env.WALLETCONNECT_PROJECT_ID,
    SQUIDWARD_ENDPOINT: process.env.SQUIDWARD_ENDPOINT,
    FILEBASE_GATEWAY_URL: process.env.FILEBASE_GATEWAY_URL,
  },
  async redirects() {
    return [
      {
        source: "/explore",
        destination: "/",
        permanent: true,
      },
      {
        source: "/spaces/:spaceId",
        destination: "/playlists/:spaceId",
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

const sentryWebpackPluginOptions = {
  silent: true,
};

module.exports = withSentryConfig(moduleExports, sentryWebpackPluginOptions);
