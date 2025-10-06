import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
   eslint: {
    ignoreDuringBuilds: true, // Ignora ESLint durante el build
  },
  typescript: {
    ignoreBuildErrors: true, // También ignora errores de TypeScript
  },
};

export default nextConfig;
