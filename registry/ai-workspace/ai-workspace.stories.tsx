import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview";
import { AiWorkspaceExample } from "./ai-workspace-example";

const meta = preview.meta({
  title: "Templates/AiWorkspace",
  component: AiWorkspaceExample,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "desktop" } },
});

export default meta;

const left = (element: HTMLElement) => element.getBoundingClientRect().left;

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

export const ChatOnRight = meta.story({
  args: { defaultChatSide: "right" },
  parameters: { chromatic: { disableSnapshot: false } },
});

export const SwitchChatSide = meta.story({
  play: async ({ canvas }) => {
    const chat = canvas.getByRole("region", { name: "AI チャット" });
    const app = canvas.getByRole("region", { name: "アプリ画面" });
    const input = canvas.getByRole("textbox", { name: "メッセージ" });
    await userEvent.type(input, "書きかけ");
    await expect(left(chat)).toBeLessThan(left(app));

    await userEvent.click(canvas.getByRole("button", { name: "チャットを右に移す" }));
    await expect(left(chat)).toBeGreaterThan(left(app));
    await expect(input).toHaveValue("書きかけ");

    await userEvent.click(canvas.getByRole("button", { name: "チャット" }));
    await expect(chat).not.toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "チャット" }));
    await expect(input).toHaveValue("書きかけ");
  },
});

export const ResizeChat = meta.story({
  play: async ({ canvas }) => {
    const chat = canvas.getByRole("region", { name: "AI チャット" });
    const app = canvas.getByRole("region", { name: "アプリ画面" });
    const handle = canvas.getByRole("separator", { name: "チャット欄の幅" });
    const width = () => Math.round(chat.getBoundingClientRect().width);
    const drag = async (distance: number) => {
      const x = left(handle);
      await userEvent.pointer([
        { keys: "[MouseLeft>]", target: handle, coords: { clientX: x, clientY: 200 } },
        { target: handle, coords: { clientX: x + distance, clientY: 200 } },
        { keys: "[/MouseLeft]", target: handle, coords: { clientX: x + distance, clientY: 200 } },
      ]);
    };

    await expect(width()).toBe(384);
    await drag(60);
    await expect(width()).toBe(444);

    // 右に置いたときは、左へ動かすと広がる
    await userEvent.click(canvas.getByRole("button", { name: "チャットを右に移す" }));
    await expect(width()).toBe(444);
    await drag(60);
    await expect(width()).toBe(384);
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(width()).toBe(400);

    // どちらかがつぶれるまでは動かせない
    await userEvent.keyboard("{Home}");
    await expect(width()).toBe(288);
    await userEvent.keyboard("{End}");
    await expect(app.getBoundingClientRect().width).toBeGreaterThan(300);
    await userEvent.dblClick(handle);
    await expect(width()).toBe(384);
  },
});

/** ボタン 1 つで広げ、元の幅に戻す。アプリ画面も端に残る */
export const ExpandChat = meta.story({
  play: async ({ canvas }) => {
    const width = (name: string) => Math.round(canvas.getByRole("region", { name }).getBoundingClientRect().width);
    const total = width("AI チャット") + width("アプリ画面");
    await userEvent.click(canvas.getByRole("button", { name: "チャットを広げる" }));
    await expect(width("アプリ画面")).toBe(320);
    await expect(width("AI チャット")).toBeGreaterThan(total - 325);
    await expect(canvas.queryByRole("separator", { name: "チャット欄の幅" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "元の幅に戻す" }));
    await expect(width("AI チャット")).toBe(384);
  },
});

export const SendMessage = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "新しいチャット" }));
    const input = canvas.getByRole("textbox", { name: "メッセージ" });
    await userEvent.type(input, "一行目{Shift>}{Enter}{/Shift}二行目");
    await expect(input).toHaveValue("一行目\n二行目");

    // 変換を確定する Enter では送らない
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, isComposing: true }));
    await expect(input).toHaveValue("一行目\n二行目");

    await userEvent.keyboard("{Enter}");
    await expect(input).toHaveValue("");
    const log = within(canvas.getByRole("log", { name: "会話" }));
    await waitFor(() => expect(log.getByText(/ダミーの返答/)).toBeVisible(), { timeout: 3000 });
    // 送ったチャットが履歴に加わる
    const history = within(canvas.getByRole("navigation", { name: "チャット履歴" }));
    await expect(history.getByRole("button", { current: true })).toHaveTextContent("一行目");
  },
});

export const ReplyWithChoice = meta.story({
  play: async ({ canvas }) => {
    const choices = within(canvas.getByRole("list", { name: "返答の候補" }));
    await userEvent.click(choices.getByRole("button", { name: "先月と比べる" }));
    const log = within(canvas.getByRole("log", { name: "会話" }));
    await expect(log.getByText("先月と比べる")).toBeVisible();
    // 答え終わった候補は残さない
    await expect(canvas.queryByRole("list", { name: "返答の候補" })).toBeNull();
    await waitFor(() => expect(log.getByText(/ダミーの返答/)).toBeVisible(), { timeout: 3000 });
  },
});

export const Unavailable = meta.story({
  args: { unavailableReason: "今月の利用の上限に達しました。来月 1 日から使えます。" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("上限に達しました");
    await expect(canvas.queryByRole("list", { name: "返答の候補" })).toBeNull();
    const input = canvas.getByRole("textbox", { name: "メッセージ" });
    await userEvent.type(input, "質問{Enter}");
    await expect(input).toHaveValue("質問");
  },
});

export const RememberChatOpen = meta.story({
  args: { defaultChatOpen: false, onChatOpenChange: fn() },
  play: async ({ args, canvas }) => {
    const chat = canvas.getByLabelText("AI チャット");
    await expect(chat).not.toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "チャット" }));
    await expect(chat).toBeVisible();
    await expect(args.onChatOpenChange).toHaveBeenLastCalledWith(true);
    // 開いたままの操作では知らせない
    await userEvent.click(canvas.getByRole("button", { name: "新しいチャット" }));
    await expect(args.onChatOpenChange).toHaveBeenCalledOnce();
  },
});

export const ReplyWhileClosed = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "メッセージ" });
    const log = canvas.getByRole("log", { name: "会話" });
    await userEvent.type(input, "長い文{Shift>}" + "{Enter}".repeat(40) + "{/Shift}終わり{Enter}");
    await userEvent.click(canvas.getByRole("button", { name: "チャット" }));
    await waitFor(() => expect(log).toHaveTextContent(/ダミーの返答/), { timeout: 3000 });
    await userEvent.click(canvas.getByRole("button", { name: "チャット" }));
    await expect(log.scrollTop).toBeGreaterThan(0);
    await expect(log.scrollHeight - log.clientHeight - log.scrollTop).toBeLessThan(2);
  },
});

export const NarrowAccount = meta.story({
  globals: { viewport: { value: "mobile1" } },
  play: async ({ canvas }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "サイドバーを開閉する" }));
    await userEvent.click(await body.findByRole("button", { name: "山田 花子のメニュー" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "アカウント設定" }));
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByLabelText("アプリ画面")).toBeVisible();
  },
});

export const Narrow = meta.story({
  globals: { viewport: { value: "mobile1" } },
  play: async ({ canvas }) => {
    const app = canvas.getByLabelText("アプリ画面");
    await expect(app).not.toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "サイドバーを開閉する" }));
    const sidebar = within(await within(document.body).findByRole("dialog"));
    await userEvent.click(sidebar.getByRole("button", { name: "顧客" }));
    await expect(app).toBeVisible();
    await expect(canvas.getByLabelText("AI チャット")).not.toBeVisible();

    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "サイドバーを開閉する" }));
    await userEvent.click(await within(document.body).findByRole("button", { name: "サイドバーを閉じる" }));
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
  },
});
