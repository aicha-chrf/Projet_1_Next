// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   images: {
//    remotePatterns: [
//     {
//       protocol: "https",
//       hostname: "axoriaBlogPullZone.b-cdn.net",
//       pathname: "/**"
//     }
//    ]
//   },
// };

// export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "axoriablogpullzone.b-cdn.net", 
        // la faut ecrir le lien en lowercase meme si dans bunny cdn en majuscule 
        pathname: "/**"
      }
    ]
  },
};

export default nextConfig;