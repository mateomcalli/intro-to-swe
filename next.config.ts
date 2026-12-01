import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  logging: {
    // forwarding browser console output into the dev log made `next dev` rebuild and
    // reload the page every time the page logged something, so the page refreshed forever
    browserToTerminal: false,
  },
  images: {
    // TV show cover art from tvMaze API wow
    remotePatterns: [
      {
        protocol: "https",
        hostname: "static.tvmaze.com",
        pathname: "/uploads/images/**",
      },
    ],
  },
};

export default nextConfig;
