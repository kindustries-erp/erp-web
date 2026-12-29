import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";
import { reviewStorePlugin } from "./vite/review-store.plugin";

const buildVersion =
  process.env.BUILD_VERSION ??
  `${new Date().toISOString()}-${Math.random().toString(36).slice(2, 8)}`;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const apiPort = process.env.VITE_API_PORT || env.VITE_API_PORT;
  const apiHost = process.env.VITE_HOST || env.VITE_HOST || "127.0.0.1";
  const apiBaseUrl =
    process.env.VITE_API_BASE_URL ||
    env.VITE_API_BASE_URL ||
    (apiPort ? `http://${apiHost}:${apiPort}` : "");
  const cleanApiUrl = apiBaseUrl.replace(/\/$/, "");
  const escapedApiUrl = cleanApiUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const apiUrlPattern = new RegExp(`^${escapedApiUrl}/.*`, "i");
  return {
    server: {
      host: process.env.VITE_HOST || env.VITE_HOST || "127.0.0.1",
      port: Number(process.env.PORT || env.PORT || 5173),
      watch: {
        ignored: [
          "**/node_modules/**",
          "**/dist/**",
          "**/.git/**",
          "**/db/**",
          "**/docs/**",
          "**/.vscode/**",
          "**/e2e/.artifacts/**",
        ],
      },
    },
    optimizeDeps: {
      include: ["pdfjs-dist/build/pdf.worker.min.mjs"],
    },
    build: {
      chunkSizeWarningLimit: 2000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return;
            if (
              id.includes("react-pdf") ||
              id.includes("pdfjs-dist") ||
              id.includes("xlsx") ||
              id.includes("jszip")
            ) {
              return "vendor-docs";
            }
            if (id.includes("chart.js") || id.includes("react-chartjs-2")) {
              return "vendor-chart";
            }
            if (id.includes("i18next") || id.includes("react-i18next")) {
              return "vendor-i18n";
            }
            if (id.includes("@xyflow/")) {
              return "vendor-xyflow";
            }
            if (
              id.includes("jspdf") ||
              id.includes("docx-preview") ||
              id.includes("html-to-image") ||
              id.includes("qrcode")
            ) {
              return "vendor-export";
            }
            if (id.includes("@radix-ui/")) {
              return "vendor-radix";
            }
            if (id.includes("@tanstack/")) {
              return "vendor-tanstack";
            }
            if (id.includes("lucide-react") || id.includes("motion")) {
              return "vendor-ui";
            }
            if (
              /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)
            ) {
              return "vendor-react";
            }
          },
        },
      },
    },
    define: {
      __APP_BUILD_VERSION__: JSON.stringify(buildVersion),
      __APP_ENV__: JSON.stringify(
        env.APP_ENV || process.env.APP_ENV || "development",
      ),
    },
    plugins: [
      react(),
      reviewStorePlugin(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["favicon.svg", "icon-192.png", "icon-512.png"],
        manifest: {
          name: "Hệ thống ERP",
          short_name: "ERP",
          description: "Hệ thống ERP",
          theme_color: "#ffffff",
          background_color: "#ffffff",
          display: "standalone",
          start_url: "/",
          scope: "/",
          icons: [
            {
              src: "icon-192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "maskable",
            },
            {
              src: "icon-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          globPatterns: ["**/*.{js,css,ico,png,svg}"],
          maximumFileSizeToCacheInBytes: 5000000,
          navigateFallbackDenylist: [/^\/decks\//],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/api-vinvoice\.viettel\.vn\/.*/i,
              handler: "NetworkOnly",
            },
            {
              urlPattern: /\/portal\/progress/i,
              handler: "NetworkOnly",
            },
            {
              urlPattern: apiUrlPattern,
              handler: "NetworkFirst",
              options: {
                cacheName: "api-cache",
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24, // 1 day
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        "@/v2": path.resolve(__dirname, "./src/v2"),
        "@/v1": path.resolve(__dirname, "./src/v1"),
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
