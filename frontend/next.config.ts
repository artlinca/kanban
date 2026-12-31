import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain files for nginx (see deploy/); otherwise a Node.js server
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
