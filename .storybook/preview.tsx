import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/react-vite";

import "./preview.css";

const preview = definePreview({
  addons: [addonDocs(), addonA11y()],
  parameters: {
    // アクセシビリティ違反はテストの失敗として扱う
    a11y: { test: "error" },
    // Chromatic の無料枠(月 5,000 枚)を守るため、撮影は Story ごとに有効にする
    chromatic: { disableSnapshot: true },
  },
  globalTypes: {
    theme: {
      description: "テーマ",
      toolbar: { icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light" },
  decorators: [
    (Story, { globals, viewMode, parameters }) => {
      // Dialog などは body の直下に出るので、単独表示では html にもテーマを付ける
      document.documentElement.classList.toggle("dark", viewMode === "story" && globals.theme === "dark");
      return (
        <div className={globals.theme === "dark" ? "dark" : undefined}>
          <div className={`bg-background text-foreground ${parameters.layout === "fullscreen" ? "" : "p-6"}`}>
            <Story />
          </div>
        </div>
      );
    },
  ],
});

export default preview;
