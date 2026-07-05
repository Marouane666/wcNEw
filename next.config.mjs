/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "flagcdn.com" },
      { protocol: "https", hostname: "**.bbci.co.uk" },
      { protocol: "https", hostname: "**.espncdn.com" },
      { protocol: "https", hostname: "**.skysports.com" },
    ],
  },
};

export default nextConfig;
