import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";
import { mergeConfig } from "vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx", "../registry/**/*.stories.tsx"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
    "@chromatic-com/storybook",
  ],
  framework: "@storybook/react-vite",
  viteFinal: (config) =>
    mergeConfig(config, {
      resolve: {
        alias: [
          // テンプレートは公開後と同じ名前で読み込むので、手元のソースに向ける
          { find: "@n-design-system/ui", replacement: fileURLToPath(new URL("../src/index.ts", import.meta.url)) },
          // ほかのテンプレートのファイルは、取り込んだ後の置き場所で読み込む
          {
            find: /^@\/components\/(ai-workspace|form-page)/,
            replacement: fileURLToPath(new URL("../registry/$1/$1", import.meta.url)),
          },
        ],
      },
      plugins: [tailwindcss()],
    }),
};

export default config;
