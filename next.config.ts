import path from "path"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ["pdfkit", "@sparticuz/chromium", "puppeteer-core"],
  outputFileTracingIncludes: {
    "/api/passport": ["./node_modules/@sparticuz/chromium/bin/**", "./src/fonts/**/*"],
  },
}

export default nextConfig
