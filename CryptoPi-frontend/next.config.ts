import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use webpack instead of turbopack for MeshJS WASM compatibility
  webpack: (config, { isServer }) => {
    // MeshJS requires these polyfills for browser compatibility
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
      };
    }
    
    // Handle WebAssembly for Cardano serialization
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
      layers: true,
    };

    return config;
  },
  // Add empty turbopack config to acknowledge we're using webpack intentionally
  turbopack: {},
};

export default nextConfig;
