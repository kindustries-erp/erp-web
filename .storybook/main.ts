import type { StorybookConfig } from "@storybook/react-vite";
import path from "path";

const config: StorybookConfig = {
  // Ba vùng quét: shared/components (title "Components/<Layer>/<Name>"), core (title "Core/<Họ>/<Name>"), modules (title "Modules/<Module>/<Name>")
  stories: [
    "../src/v2/shared/components/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    "../src/v2/core/**/*.stories.@(js|jsx|mjs|ts|tsx)",
    "../src/v2/modules/**/*.stories.@(js|jsx|mjs|ts|tsx)",
  ],
  addons: ["@storybook/addon-essentials", "@storybook/addon-interactions"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {
    autodocs: "tag",
  },
  async viteFinal(viteConfig) {
    // Filter out VitePWA plugin in Storybook to avoid service worker caching
    const filteredPlugins = (viteConfig.plugins || []).filter((plugin: any) => {
      const name =
        plugin && typeof plugin === "object" && "name" in plugin
          ? plugin.name
          : "";
      return !name.includes("pwa");
    });

    return {
      ...viteConfig,
      plugins: filteredPlugins,
      define: {
        ...viteConfig.define,
        // Bật dữ liệu mẫu cho story (xem invoices-finance/api/sampleMode.ts)
        "import.meta.env.VITE_STORYBOOK": JSON.stringify("true"),
      },
      resolve: {
        ...viteConfig.resolve,
        alias: {
          ...viteConfig.resolve?.alias,
          "@/v2": path.resolve(__dirname, "../src/v2"),
          "@": path.resolve(__dirname, "../src"),
        },
      },
    };
  },
};

export default config;
