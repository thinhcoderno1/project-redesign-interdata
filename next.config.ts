import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  trailingSlash: true,
  // Chờ metadata xong mới gửi trang, để canonical luôn nằm trong <head>.
  htmlLimitedBots: /.*/,
  headers() {
    return [
      {
        // Đổi nội dung font thì phải đổi tên file.
        source: "/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Ảnh có thể được thay mà giữ nguyên tên, nên chỉ lưu 1 ngày.
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  redirects() {
    return [
      {
        source: "/black-friday/",
        destination: "/blackfriday/",
        permanent: true,
      },
      {
        source: "/vietnam-co-location/",
        destination: "/vietnam-colocation/",
        permanent: true,
      },
      {
        source: "/vietnam-dedicated-server/",
        destination: "/thue-may-chu-vat-ly/",
        permanent: true,
      },
      {
        source: "/intel-platinum-gen2-cloud/",
        destination: "/platinum-cloud-server/",
        permanent: true,
      },
      {
        source: "/amd-epyc-gen3-cloud/",
        destination: "/amd-cloud-server/",
        permanent: true,
      },
      { source: "/platinum/", destination: "/vps-platinum/", permanent: true },
      {
        source: "/vps-gold-nvme-u2/",
        destination: "/vps-gold/",
        permanent: true,
      },
      {
        source: "/vps-gold-enterprise-1gbps/",
        destination: "/vps-gold/",
        permanent: true,
      },
      { source: "/about-us/", destination: "/gioi-thieu/", permanent: true },
      { source: "/contact/", destination: "/lien-he/", permanent: true },
      {
        source: "/privacy-policy/",
        destination: "/chinh-sach-bao-mat/",
        permanent: true,
      },
      {
        source: "/terms-and-condition/",
        destination: "/dieu-khoan-su-dung-dich-vu/",
        permanent: true,
      },
      {
        source: "/service-level-agreement/",
        destination: "/cam-ket-chat-luong-dich-vu/",
        permanent: true,
      },
    ];
  },
  images: {
    qualities: [75, 82],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "admin.interdata.vn",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "interdata.vn",
        pathname: "/blog/wp-content/uploads/**",
      },
    ],
  },
};
export default config;
