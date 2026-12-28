import { expect, fn, userEvent } from "storybook/test";

import preview from "../../.storybook/preview";
import { EmptyState } from "./empty-state";

const meta = preview.meta({ title: "Templates/EmptyState", component: EmptyState });

export default meta;

const onAction = fn();

export const Default = meta.story({
  args: {
    title: "プロジェクトがありません",
    description: "最初のプロジェクトを作成しましょう。",
    actionLabel: "プロジェクトを作成",
    onAction,
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "プロジェクトを作成" }));
    await expect(onAction).toHaveBeenCalledOnce();
  },
});

export const WithoutAction = meta.story({
  args: { title: "プロジェクトがありません", description: "追加されると、ここに表示されます。" },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});
