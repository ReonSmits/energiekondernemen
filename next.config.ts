import { existsSync } from "node:fs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Het originele logo gebruiken zodra public/images/logo.png er is (bepaald bij de build).
  env: { NEXT_PUBLIC_LOGO: existsSync("public/images/logo.png") ? "1" : "" },
  serverExternalPackages: ["postgres", "nodemailer", "puppeteer-core"],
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
