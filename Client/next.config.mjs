/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
      return [
          {
              source: '/api/:path*', // Match all routes starting with "/api/"
              destination: 'http://localhost:8001/api/:path*', // Proxy to backend
          },
      ];
  },
};
export default nextConfig;
