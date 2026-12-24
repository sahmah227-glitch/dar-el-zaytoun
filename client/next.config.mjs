/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /**
   * Browser requests go to the same origin (/api/...) and Next proxies them to the API,
   * so the browser bundle needs no API URL and there is no CORS.
   */
  async rewrites() {
    const api = process.env.API_URL || "http://localhost:4000";
    return [{ source: "/api/:path*", destination: `${api}/api/:path*` }];
  },
};

export default nextConfig;
