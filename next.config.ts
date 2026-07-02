import type { NextConfig } from "next";

const firebaseProjectHost =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_HOST ||
  `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "askwhatsappbot-5182e"}.firebaseapp.com`;

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/__/auth/:path*",
        destination: `https://${firebaseProjectHost}/__/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
