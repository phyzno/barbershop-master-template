import withPWA from 'next-pwa';

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {}, 
};

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: false, // <-- এটি আপাতত false করে দিন টেস্ট করার জন্য
})(nextConfig);