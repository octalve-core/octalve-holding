import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    return [
      {
        source: "/leadership/olamide-ismail",
        destination: "/leadership/ismail-aminullahi-olamide",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
