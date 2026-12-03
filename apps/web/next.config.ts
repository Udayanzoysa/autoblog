import type { NextConfig } from "next";

function uploadRemotePatterns() {
  const candidates = [
    process.env.NEXT_PUBLIC_API_URL,
    "http://localhost:3001/api/v1",
    "http://localhost:3002/api/v1",
  ].filter(Boolean) as string[];

  const patterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];
  const seen = new Set<string>();

  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      const key = `${url.protocol}//${url.host}`;
      if (seen.has(key)) continue;
      seen.add(key);

      patterns.push({
        protocol: url.protocol.replace(":", "") as "http" | "https",
        hostname: url.hostname,
        ...(url.port ? { port: url.port } : {}),
        pathname: "/uploads/**",
      });
    } catch {
      // Ignore malformed env values.
    }
  }

  return patterns;
}

const isLocalApi = (() => {
  try {
    const host = new URL(
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1",
    ).hostname;
    return host === "localhost" || host === "127.0.0.1";
  } catch {
    return true;
  }
})();

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 70, 75],
    remotePatterns: uploadRemotePatterns(),
    // Required in Next 16 when the media API is on localhost / a private IP.
    dangerouslyAllowLocalIP: isLocalApi,
  },
  // Docker uses the standalone server. Vercel packages the Next.js build itself.
  output: process.env.VERCEL === "1" ? undefined : "standalone",
  poweredByHeader: false,
  compress: true,
};

export default nextConfig;
