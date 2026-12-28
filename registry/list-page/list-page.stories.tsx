import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview";
import { ListPageExample } from "./list-page-example";

const meta = preview.meta({
  title: "Templates/ListPage",
  component: ListPageExample,
  parameters: { layout: "fullscreen" },
});

export default meta;

const body = within(document.body);

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

export const Empty = meta.story({
  args: { projects: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("プロジェクトはまだありません。")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "プロジェクトを追加" }));
    await expect(canvas.getByRole("table", { name: "プロジェクトの一覧" })).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("追加しました。");
  },
});

export const LoadFailed = meta.story({
  args: { defaultStatus: "error" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("一覧を読み込めませんでした。");
    await userEvent.click(canvas.getByRole("button", { name: "読み込み直す" }));
    await expect(canvas.getByText("読み込んでいます…")).toBeVisible();
    await expect(await canvas.findByRole("table", {}, { timeout: 3000 })).toBeVisible();
  },
});

export const Delete = meta.story({
  args: { onDelete: fn(() => new Promise((resolve) => setTimeout(resolve, 100))) },
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole("button", { name: "「春のキャンペーン」を削除" });
    await userEvent.click(remove);
    await userEvent.click(await body.findByRole("button", { name: "キャンセル" }));
    await waitFor(() => expect(remove).toHaveFocus());

    await userEvent.click(remove);
    await userEvent.click(await body.findByRole("button", { name: "削除する" }));
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull());
    await expect(args.onDelete).toHaveBeenCalledWith("1");
    await expect(canvas.getByRole("status")).toHaveTextContent("「春のキャンペーン」を削除しました。");
    await expect(canvas.queryByText("春のキャンペーン")).toBeNull();
    await expect(canvas.getByRole("button", { name: "プロジェクトを追加" })).toHaveFocus();
  },
});

export const DeleteFailed = meta.story({
  args: { onDelete: () => Promise.reject(new Error()) },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "「春のキャンペーン」を削除" }));
    const dialog = within(await body.findByRole("alertdialog"));
    await userEvent.click(dialog.getByRole("button", { name: "削除する" }));
    await expect(await dialog.findByRole("alert")).toHaveTextContent("削除できませんでした。");
    await expect(dialog.getByRole("button", { name: "削除する" })).toHaveFocus();
  },
});

export const Narrow = meta.story({
  globals: { viewport: { value: "mobile1" } },
  play: async () => {
    // 表だけが横に動き、画面は広がらない
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
});
