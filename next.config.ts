import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "starlet-dreary-treading.ngrok-free.dev",
    "localhost:3000",
    "127.0.0.1:3000",
  ],
};

export default nextConfig;
