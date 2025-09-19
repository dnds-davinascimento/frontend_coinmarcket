import type { NextConfig } from "next";
import type { NextConfig as ConfigWithRewrites } from "next/dist/server/config-shared";


const nextConfig: NextConfig & ConfigWithRewrites = {
  // Suas configurações existentes
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'bucketcroi.s3.amazonaws.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'bucketcroi.s3.sa-east-1.amazonaws.com',
        pathname: '/**',
      }
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://52.67.231.8:4000/:path*',
      },
    ];
  },
};

export default nextConfig;
