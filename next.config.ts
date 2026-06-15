import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3", "@node-rs/argon2"],
};

module.exports = {
  allowedDevOrigins: ['192.168.1.96'],
};

export default nextConfig;
