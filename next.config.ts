import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  devIndicators: false,
  async redirects() {
    return [{ source: '/work', destination: '/projects', permanent: true }]
  },
};

export default nextConfig;
