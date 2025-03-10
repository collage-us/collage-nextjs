const isProd = process.env.NODE_ENV === 'production';

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
      return [
          {
              source: '/api/:path*', // Match all routes starting with "/api/"
              destination: isProd
                ? 'https://collage-backend-flask-meq4l.ondigitalocean.app/api/:path*'
                : 'http://localhost:8001/api/:path*', // Proxy to backend
          },
      ];
  },
  async redirects () {
    return [
        {
            source: '/platform/network',
            destination: '/platform/network/discover',
            permanent: true,
        },
    ]
  },
};
export default nextConfig;
