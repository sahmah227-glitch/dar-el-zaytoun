/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /**
   * الطلبات اللي بتيجي من المتصفح بتروح على نفس الدومين (/api/...) وNext بيحوّلها للسيرفر،
   * فمش محتاجين رابط API في الكود اللي بيشتغل في المتصفح ولا CORS.
   */
  async rewrites() {
    const api = process.env.API_URL || "http://localhost:4000";
    return [{ source: "/api/:path*", destination: `${api}/api/:path*` }];
  },
};

export default nextConfig;
