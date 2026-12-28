import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx", "../registry/**/*.stories.tsx"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
    "@chromatic-com/storybook",
  ],
  framework: "@storybook/react-vite",
  viteFinal: (config) => ({
    ...config,
    // テンプレートは公開後と同じ名前で読み込むので、手元のソースに向ける
    resolve: {
      ...config.resolve,
      alias: {
        ...config.resolve?.alias,
        "@n-design-system/ui": fileURLToPath(new URL("../src/index.ts", import.meta.url)),
      },
    },
    plugins: [...(config.plugins ?? []), tailwindcss()],
  }),
};

export default config;
