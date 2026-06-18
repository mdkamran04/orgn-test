import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  allowedDevOrigins: [
    "3000-feyu09x6m9w7swyj.proxy.daytona.orgn.com",
  ],
};

export default nextConfig;
