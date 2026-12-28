import type { Preview } from "@storybook/react-vite";

import "./preview.css";

const preview: Preview = {
  parameters: {
    // アクセシビリティ違反はテストの失敗として扱う
    a11y: { test: "error" },
  },
  globalTypes: {
    theme: {
      description: "テーマ",
      toolbar: { icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light" },
  decorators: [
    (Story, { globals }) => (
      <div className={globals.theme === "dark" ? "dark" : undefined}>
        <div className="bg-background text-foreground p-6">
          <Story />
        </div>
      </div>
    ),
  ],
};

export default preview;
