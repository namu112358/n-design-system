import { FilePenIcon } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview";
import { AppShell } from "../app-shell/app-shell";
import { FormPageExample } from "./form-page-example";

const meta = preview.meta({
  title: "Templates/FormPage",
  component: FormPageExample,
  parameters: { layout: "fullscreen" },
  args: { title: "イベントの出展申込" },
  render: (args) => (
    <main className="flex min-h-svh">
      <FormPageExample {...args} />
    </main>
  ),
});

export default meta;

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

export const Narrow = meta.story({
  globals: { viewport: { value: "mobile1" } },
  parameters: { chromatic: { disableSnapshot: false } },
});

/** サイドバー付きの枠の中に置いた形 */
export const InAppShell = meta.story({
  args: { title: undefined },
  globals: { viewport: { value: "desktop" } },
  render: (args) => (
    <AppShell
      name="サンプルクラウド"
      currentHref="#apply"
      menu={[{ label: "イベント", items: [{ href: "#apply", label: "出展の申込", icon: FilePenIcon }] }]}
      title="イベントの出展申込"
    >
      <FormPageExample {...args} />
    </AppShell>
  ),
});

export const Save = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/項目を入力済み/)).toHaveTextContent("26 項目のうち 12 項目を入力済み");
    await expect(canvas.getByRole("link", { name: "出展の内容 残り 3" })).toBeVisible();

    await userEvent.type(canvas.getByRole("textbox", { name: "紹介文" }), "軽い蓄電池です。");
    const sale = within(canvas.getByRole("radiogroup", { name: "会場での販売" }));
    await userEvent.click(sale.getByText("なし"));
    await expect(sale.getByRole("radio", { name: "なし" })).toBeChecked();
    const fire = within(canvas.getByRole("radiogroup", { name: "火気の使用" }));
    await userEvent.click(fire.getByText("なし"));
    await expect(canvas.getByText(/項目を入力済み/)).toHaveTextContent("26 項目のうち 15 項目を入力済み");
    await expect(canvas.getByRole("link", { name: "出展の内容 入力済み" })).toBeVisible();
    await expect(canvas.getByText("保存していない変更が 3 件あります")).toBeVisible();

    // 未入力の項目が残っていても、保存できる
    const save = canvas.getByRole("button", { name: "保存する" });
    await userEvent.click(save);
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("保存しました。"));
    await expect(save).toHaveFocus();
  },
});

export const InvalidInput = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    const email = canvas.getByRole("textbox", { name: "メールアドレス" });
    await userEvent.clear(email);
    await userEvent.type(email, "sato");
    await userEvent.type(canvas.getByLabelText("搬入する日"), "2030-04-10");
    const moveOut = canvas.getByLabelText("搬出する日");
    await userEvent.type(moveOut, "2030-04-09");
    await userEvent.click(canvas.getByRole("button", { name: "保存する" }));

    await expect(canvas.getByRole("alert")).toHaveTextContent("保存していません。2 か所を直してください。");
    await waitFor(() => expect(email).toHaveFocus());
    await expect(email).toHaveAccessibleDescription("メールアドレスは name@example.com の形で入れてください。");
    await expect(moveOut).toBeInvalid();
    await expect(canvas.getByRole("link", { name: "出展者 直す所 1" })).toBeVisible();
  },
});

export const FixInput = meta.story({
  play: async ({ canvas }) => {
    const email = canvas.getByRole("textbox", { name: "メールアドレス" });
    await userEvent.clear(email);
    await userEvent.type(email, "sato{Enter}");
    await expect(email).toBeInvalid();
    // 直し始めたら、間違いの表示と前の結果は消える
    await userEvent.type(email, "@example.com");
    await expect(email).toBeValid();
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByText("未入力の項目が残っていても保存できます")).toBeVisible();
  },
});

// 年を 2 桁で入れると、30 年などの古い日付になる
export const ShortYear = meta.story({
  play: async ({ canvas }) => {
    const moveIn = canvas.getByLabelText("搬入する日");
    await userEvent.type(moveIn, "0030-04-10");
    await userEvent.click(canvas.getByRole("button", { name: "保存する" }));
    await expect(moveIn).toHaveAccessibleDescription("年は 4 桁で、月と日も入れてください。");
  },
});

export const OnlyEmpty = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    const filter = canvas.getByRole("checkbox", { name: "未入力の項目だけを表示" });
    await userEvent.click(filter);
    await expect(canvas.queryByRole("textbox", { name: "会社名" })).toBeNull();
    await expect(canvas.getByText("すべて入力済みです。")).toBeVisible();

    // 入力した途端には消えない
    const summary = canvas.getByRole("textbox", { name: "紹介文" });
    await userEvent.type(summary, "軽い");
    await expect(summary).toHaveValue("軽い");
  },
});

// 絞り込んだ後に出てきた項目も、入力している間は消えない
export const OnlyEmptyConditional = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "未入力の項目だけを表示" }));
    const fire = within(canvas.getByRole("radiogroup", { name: "火気の使用" }));
    await userEvent.click(fire.getByRole("radio", { name: "あり" }));
    const use = canvas.getByRole("textbox", { name: "火気の用途" });
    await userEvent.type(use, "調理の実演");
    await expect(use).toHaveValue("調理の実演");
    await expect(use).toHaveFocus();
  },
});

export const OutOfRange = meta.story({
  play: async ({ canvas }) => {
    const size = canvas.getByRole("textbox", { name: "小間の数" });
    // 絞り込みで隠れた欄も、表の欄も確かめる
    await userEvent.type(canvas.getByLabelText("搬入する日"), "0030-04-10");
    await userEvent.click(canvas.getByRole("checkbox", { name: "未入力の項目だけを表示" }));
    await userEvent.type(size, "15{Enter}");
    await expect(canvas.getByRole("alert")).toHaveTextContent("2 か所を直してください。");
    await expect(size).toHaveFocus();
    await expect(size).toHaveValue("15");
    await expect(size).toHaveAccessibleDescription(/10 以下の数字を入れてください。/);
    await expect(canvas.getByLabelText("搬入する日")).toBeInvalid();
  },
});

export const FixHiddenInput = meta.story({
  play: async ({ canvas }) => {
    const email = () => canvas.getByRole("textbox", { name: "メールアドレス" });
    await userEvent.clear(email());
    await userEvent.type(email(), "sato");
    await userEvent.click(canvas.getByRole("checkbox", { name: "未入力の項目だけを表示" }));
    await expect(canvas.queryByRole("textbox", { name: "メールアドレス" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "保存する" }));
    await waitFor(() => expect(email()).toHaveFocus());
    await userEvent.type(email(), "@example.com");
    await expect(email()).toHaveValue("sato@example.com");
    await expect(email()).toHaveFocus();
  },
});

export const EditWhileSaving = meta.story({
  play: async ({ canvas }) => {
    const summary = canvas.getByRole("textbox", { name: "紹介文" });
    await userEvent.type(summary, "軽い");
    await userEvent.click(canvas.getByRole("button", { name: "保存する" }));
    await userEvent.type(summary, "です");
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("保存しました。"));
    await expect(canvas.getByText("保存していない変更が 1 件あります")).toBeVisible();
  },
});

export const Reselect = meta.story({
  play: async ({ canvas }) => {
    const option = canvas.getByRole("checkbox", { name: "省エネ" });
    await userEvent.click(option);
    await expect(canvas.getByText("保存していない変更が 1 件あります")).toBeVisible();
    await userEvent.click(option);
    await expect(canvas.queryByText(/保存していない変更/)).toBeNull();
  },
});

export const Conditional = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("textbox", { name: "火気の用途" })).toBeNull();
    const fire = within(canvas.getByRole("radiogroup", { name: "火気の使用" }));
    await userEvent.click(fire.getByRole("radio", { name: "あり" }));
    await expect(canvas.getByRole("textbox", { name: "火気の用途" })).toBeVisible();
    await expect(canvas.getByText(/項目を入力済み/)).toHaveTextContent("27 項目のうち");
  },
});

export const NumberTable = meta.story({
  play: async ({ canvas }) => {
    const table = within(canvas.getByRole("table", { name: "会場に来る人数" }));
    await userEvent.click(table.getByRole("textbox", { name: "1 日目 受付" }));
    await userEvent.keyboard("{Enter}");
    const next = table.getByRole("textbox", { name: "2 日目 受付" });
    await expect(next).toHaveFocus();
    await userEvent.keyboard("3{ArrowDown}");
    await expect(next).toHaveValue("3");
    await expect(table.getByRole("textbox", { name: "3 日目 受付" })).toHaveFocus();
    await expect(table.getByRole("row", { name: /^合計/ })).toHaveTextContent("合計456");
  },
});
