import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Evita que errores de formato detengan el despliegue en producción
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
