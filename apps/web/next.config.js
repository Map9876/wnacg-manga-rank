/** @type {import('next').NextConfig} */
const nextConfig = {
  // 静态导出用于 GitHub Pages
  output: 'export',

  // 图片配置
  images: {
    unoptimized: true, // 静态导出需要禁用图片优化
  },

  // 环境变量
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'https://wnacg-toplist-crawler.hhdheuwjbgg.workers.dev',
  },

  // 导出时的路径配置
  trailingSlash: true,
};

module.exports = nextConfig;
