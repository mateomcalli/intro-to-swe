import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
