import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview";
import { SettingsPageExample } from "./settings-page-example";

const meta = preview.meta({
  title: "Templates/SettingsPage",
  component: SettingsPageExample,
  parameters: { layout: "fullscreen" },
});

export default meta;

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

export const ReadOnly = meta.story({
  args: { canEdit: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("textbox")).toBeNull();
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.getByText("未設定")).toBeVisible();
  },
});

export const Save = meta.story({
  args: { onSave: fn(() => new Promise((resolve) => setTimeout(resolve, 100))) },
  play: async ({ args, canvas }) => {
    const section = within(canvas.getByRole("region", { name: "会社の情報" }));
    const name = section.getByRole("textbox", { name: "会社名" });
    await userEvent.type(name, " 東京支店");
    // 続けて押しても 1 回だけ保存し、フォーカスは外れない
    await userEvent.dblClick(section.getByRole("button", { name: "保存する" }));
    await waitFor(() => expect(section.getByRole("status")).toHaveTextContent("保存しました。"));
    await expect(args.onSave).toHaveBeenCalledOnce();
    await expect(section.getByRole("button", { name: "保存する" })).toHaveFocus();

    // 入力を変えたら、前の結果は消える
    await userEvent.type(name, "2");
    await expect(section.getByRole("status")).toBeEmptyDOMElement();
  },
});

export const InvalidInput = meta.story({
  args: { onSave: fn() },
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ args, canvas }) => {
    const section = within(canvas.getByRole("region", { name: "会社の情報" }));
    const name = section.getByRole("textbox", { name: "会社名" });
    await userEvent.clear(name);
    await userEvent.click(section.getByRole("button", { name: "保存する" }));
    await expect(name).toHaveFocus();
    await expect(name).toBeInvalid();
    await expect(name).toHaveAccessibleDescription("会社名を入力してください。");
    await expect(args.onSave).not.toHaveBeenCalled();
  },
});

// Enter を押すと、Base UI はブラウザの検査もする。その結果が、手本の検査と食い違わない
export const SaveWithEnter = meta.story({
  args: { onSave: fn(async () => {}) },
  play: async ({ args, canvas }) => {
    const section = within(canvas.getByRole("region", { name: "通知" }));
    const email = section.getByRole("textbox", { name: "通知の送り先" });
    await userEvent.clear(email);
    await userEvent.type(email, "{Enter}");
    await expect(email).toHaveAccessibleDescription("「@」を含めて入力してください。");
    await userEvent.type(email, "info@{Enter}");
    await waitFor(() => expect(section.getByRole("status")).toHaveTextContent("保存しました。"));
    await expect(args.onSave).toHaveBeenCalledOnce();
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
  },
});

export const SaveFailed = meta.story({
  args: { onSave: () => Promise.reject(new Error()) },
  play: async ({ canvas }) => {
    const section = within(canvas.getByRole("region", { name: "通知" }));
    await userEvent.click(section.getByRole("button", { name: "保存する" }));
    await expect(await section.findByRole("alert")).toHaveTextContent("保存できませんでした。");
    await expect(section.getByRole("textbox")).toHaveValue("info@example.com");
  },
});

export const Narrow = meta.story({
  args: { canEdit: false },
  globals: { viewport: { value: "mobile1" } },
  play: async () => {
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
});
