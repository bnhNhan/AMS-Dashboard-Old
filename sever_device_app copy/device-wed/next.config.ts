import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  //output: "export",
  eslint: {
    // Warning: chỉ bỏ qua lỗi ESLint khi build, vẫn báo khi dev
    ignoreDuringBuilds: true
  }
}

export default nextConfig
