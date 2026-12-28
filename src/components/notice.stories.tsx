import { expect } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { Notice } from "./notice.js";

const meta = preview.meta({ title: "Components/Notice", component: Notice, tags: ["autodocs"] });

export default meta;

export const Tones = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <div className="flex flex-col gap-3">
      <Notice>保存しました。</Notice>
      <Notice tone="warning">保存しましたが、メールは送れませんでした。</Notice>
      <Notice tone="error">保存できませんでした。もう一度お試しください。</Notice>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("保存しました。");
    await expect(canvas.getAllByRole("alert")).toHaveLength(2);
  },
});

export const Empty = meta.story({
  play: async ({ canvas }) => {
    const notice = canvas.getByRole("status");
    await expect(notice).toBeEmptyDOMElement();
    await expect(notice.getBoundingClientRect().height).toBe(0);
  },
});
