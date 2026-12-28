import { expect, screen, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview";
import { ChatFormExample } from "./chat-form-example";
import { useChatForm } from "./use-chat-form";

const meta = preview.meta({
  title: "Templates/ChatForm",
  component: ChatFormExample,
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "desktop" } },
});

export default meta;

type Canvas = ReturnType<typeof within>;

/** チャットとアプリ画面には同じ名前の欄が出るので、分けて探す */
const parts = (canvas: Canvas) => ({
  app: within(canvas.getByLabelText("アプリ画面")),
  log: canvas.getByRole("log", { name: "会話" }),
  prompt: within(canvas.getByRole("group", { name: "質問への答え" })),
  composer: canvas.getByRole("textbox", { name: "メッセージ" }),
});

const askingLabel = (canvasElement: HTMLElement) => canvasElement.querySelector("[data-asking=true]")?.textContent;

const useLastApplication = async (canvas: Canvas) => {
  await userEvent.click(canvas.getByRole("button", { name: "前回の申込と同じ内容を入れる" }));
  await waitFor(() => expect(parts(canvas).app.getByLabelText("会社名")).toHaveValue("青葉商事株式会社"), { timeout: 3000 });
};

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

/** チャットの中の欄で選んで、次へ進む */
const choose = async (prompt: ReturnType<typeof within>, value: string) => {
  await userEvent.selectOptions(prompt.getByRole("combobox"), value);
  await userEvent.click(prompt.getByRole("button", { name: "次へ" }));
};

/** チャットの中の欄に入れると、アプリ画面の同じ欄にも出て、「次へ」で次の項目へ進む */
export const AnswerInChat = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { app, log, prompt } = parts(canvas);
    await expect(askingLabel(canvasElement)).toContain("会社名質問中");
    await userEvent.type(prompt.getByLabelText("会社名"), "みなと製作所");
    // 打っている途中から、アプリ画面にも出る
    await expect(app.getByLabelText("会社名")).toHaveValue("みなと製作所");
    await expect(askingLabel(canvasElement)).toContain("会社名");
    await userEvent.keyboard("{Enter}");
    await expect(log).toHaveTextContent("業種はどれですか?");
    await expect(askingLabel(canvasElement)).toContain("業種質問中");

    // 続けて答えられるように、フォーカスも次へ移る
    await waitFor(() => expect(prompt.getByLabelText("業種")).toHaveFocus());
    await choose(prompt, "小売");
    await expect(app.getByLabelText("業種")).toHaveValue("小売");
    await waitFor(() => expect(prompt.getByLabelText("担当者の名前")).toHaveFocus());
  },
});

/** アプリ画面で入れると、チャットに知らせが出て、その質問を飛ばす */
export const EditInApp = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { app, log } = parts(canvas);
    const company = app.getByLabelText("会社名");
    await userEvent.type(company, "みなと");
    // 打っている途中では、次へ進まない
    await expect(askingLabel(canvasElement)).toContain("会社名");
    await userEvent.type(company, "製作所");
    await userEvent.tab();
    await expect(log).toHaveTextContent("アプリ画面で「会社名」が入りました: みなと製作所");
    await expect(askingLabel(canvasElement)).toContain("業種");
    await expect(app.getByLabelText("業種")).toHaveFocus();

    await userEvent.selectOptions(app.getByLabelText("業種"), "製造");
    await userEvent.selectOptions(app.getByLabelText("業種"), "小売");
    await expect(log).toHaveTextContent("アプリ画面で「業種」が入りました: 小売");
    await expect(log).not.toHaveTextContent("入りました: 製造");
    await expect(askingLabel(canvasElement)).toContain("担当者の名前");
  },
});

/** 複数の項目をまとめて入れる。どこから入ったかを出し、取り消せる */
export const FillAtOnce = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas, canvasElement }) => {
    const { app, prompt } = parts(canvas);
    await useLastApplication(canvas);
    await expect(app.getByRole("checkbox", { name: "防災" })).toBeChecked();
    await expect(app.getAllByText("前回の申込から")).toHaveLength(7);
    await expect(askingLabel(canvasElement)).toContain("Web サイト");

    // 直した項目は、印が消える。取り消すと、直していない項目だけが空に戻る
    await userEvent.type(app.getByLabelText("会社名"), "(東京)");
    await userEvent.tab();
    await expect(app.getAllByText("前回の申込から")).toHaveLength(6);
    await userEvent.click(prompt.getByRole("button", { name: "ひとつ前の答えを取り消す" }));
    await expect(app.getByLabelText("会社名")).toHaveValue("青葉商事株式会社(東京)");
    await expect(app.getByLabelText("電話番号")).toHaveValue("");
    await expect(askingLabel(canvasElement)).toContain("業種");
  },
});

/** 聞かれていない項目も、チャットに書いて直せる。その項目が見える所まで動く */
export const InstructInChat = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { app, log, composer } = parts(canvas);
    const size = app.getByLabelText("小間の数");
    await userEvent.type(composer, "小間の数を ３ にして{Enter}");
    await waitFor(() => expect(size).toHaveValue("3"), { timeout: 3000 });
    await expect(log).toHaveTextContent("「小間の数」に入れました: 3 小間");
    const screen = canvas.getByLabelText("アプリ画面").getBoundingClientRect();
    await waitFor(() => {
      expect(size.getBoundingClientRect().top).toBeGreaterThan(screen.top);
      expect(size.getBoundingClientRect().bottom).toBeLessThan(screen.bottom);
    }, { timeout: 3000 });
    await expect(askingLabel(canvasElement)).toContain("会社名");

    // 間違いのある値は、入れずに理由を出す
    await userEvent.type(composer, "小間の数を 20 にして{Enter}");
    await waitFor(() => expect(log).toHaveTextContent("「小間の数」には入れていません。10 以下の数字を入れてください。"), {
      timeout: 3000,
    });
    await expect(size).toHaveValue("3");
  },
});

/** 返答を待つ間に入力画面で入れた値は、返答で上書きしない */
export const EditWhileResponding = meta.story({
  play: async ({ canvas }) => {
    const { app, log, composer } = parts(canvas);
    await userEvent.type(composer, "青葉商事{Enter}");
    const company = app.getByLabelText("会社名");
    await userEvent.type(company, "みなと製作所");
    await waitFor(() => expect(log).toHaveTextContent("「会社名」は、先に入れた値を残しました"), { timeout: 3000 });
    await expect(company).toHaveValue("みなと製作所");
  },
});

export const EditWhileSkipping = meta.story({
  play: async ({ canvas }) => {
    const { app, composer } = parts(canvas);
    await userEvent.type(composer, "あとで{Enter}");
    await userEvent.type(app.getByLabelText("会社名"), "みなと");
    await waitFor(() => expect(canvas.queryByText("考えています…")).toBeNull(), { timeout: 3000 });
    await expect(app.queryByText("あとで")).toBeNull();
  },
});

export const InvalidDate = meta.story({
  play: async ({ canvas }) => {
    const { app, log, composer } = parts(canvas);
    await userEvent.type(composer, "搬入する日を 2030-02-31 にして{Enter}");
    await waitFor(() => expect(log).toHaveTextContent("「搬入する日」には入れていません。"), { timeout: 3000 });
    await expect(app.getByLabelText("搬入する日")).toHaveValue("");
  },
});

/** 表の一部をアプリ画面で入れると、チャットの中の表にも出る */
export const PartialTable = meta.story({
  play: async ({ canvas }) => {
    const { app, prompt } = parts(canvas);
    while (!prompt.queryByRole("table")) await userEvent.click(prompt.getByRole("button", { name: "あとで" }));
    await userEvent.type(app.getByRole("textbox", { name: "1 日目 説明" }), "4");
    await waitFor(() => expect(prompt.getByRole("textbox", { name: "1 日目 説明" })).toHaveValue("4"));
  },
});

const openPopup = async (canvas: Canvas) => {
  const { prompt } = parts(canvas);
  while (!prompt.queryByRole("table")) await userEvent.click(prompt.getByRole("button", { name: "あとで" }));
  await userEvent.click(prompt.getByRole("button", { name: "大きく開く" }));
  return within(await screen.findByRole("dialog", { name: "会場に来る人数を、日ごとに教えてください。" }));
};

/** チャットの幅に収まらない表は、ポップアップで大きく開く */
export const Popup = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    const { app, prompt } = parts(canvas);
    const popup = await openPopup(canvas);
    const box = popup.getByRole("table").parentElement!;
    await expect(box.scrollWidth).toBe(box.clientWidth);
    await userEvent.type(popup.getByRole("textbox", { name: "1 日目 説明" }), "4");
    // 重ねた画面の後ろは読み上げの対象から外れるので、hidden も含めて探す
    for (const place of [app, prompt]) {
      await expect(place.getByRole("textbox", { name: "1 日目 説明", hidden: true })).toHaveValue("4");
    }
  },
});

/** 途中で閉じても値は残る。すべて入れて「次へ」を押すと、閉じて次へ進む */
export const AnswerInPopup = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { app, log, prompt } = parts(canvas);
    let popup = await openPopup(canvas);
    await userEvent.click(popup.getByRole("button", { name: "次へ" }));
    await expect(popup.getAllByText("まだ入っていません。")).toHaveLength(9);
    await waitFor(() => expect(popup.getByRole("textbox", { name: "1 日目 説明" })).toHaveFocus());
    await userEvent.keyboard("1");
    await userEvent.click(popup.getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(prompt.getByRole("textbox", { name: "1 日目 説明" })).toHaveValue("1");
    await expect(prompt.getByRole("button", { name: "大きく開く" })).toHaveFocus();

    popup = await openPopup(canvas);
    for (const input of popup.getAllByRole("textbox")) {
      await userEvent.clear(input);
      await userEvent.type(input, "2");
    }
    await userEvent.click(popup.getByRole("button", { name: "次へ" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(app.getByRole("textbox", { name: "3 日目 設営" })).toHaveValue("2");
    await expect(log).toHaveTextContent("質問は以上です。");
    await expect(askingLabel(canvasElement)).toBeUndefined();
    await waitFor(() => expect(prompt.getByRole("button", { name: "ひとつ前の答えを取り消す" })).toHaveFocus());

    // 取り消してこの質問に戻っても、ポップアップは開かない
    await userEvent.keyboard("{Enter}");
    await expect(prompt.getByRole("button", { name: "大きく開く" })).toBeVisible();
    await expect(screen.queryByRole("dialog")).toBeNull();
  },
});

const dates = [
  { id: "start", label: "開始日", type: "date" as const },
  { id: "end", label: "終了日", type: "date" as const },
];

function RelatedDates() {
  const form = useChatForm({
    fields: dates,
    initialValues: { start: "2030-05-10" },
    greeting: "日付を入れます。",
    check: ({ start, end }) => ({
      start: String(start) < "2030-01-01" ? "2030 年より後の日付にしてください。" : undefined,
      end: end && start && end < start ? "開始日より後の日付にしてください。" : undefined,
    }),
    reply: async () => ({ values: { start: "2029-01-01", end: "2030-03-01" } }),
  });
  return (
    <>
      <button onClick={() => form.send("まとめて入れて")}>送る</button>
      <output>{`${form.values.start} / ${form.values.end ?? "空"}`}</output>
      <div role="log">{form.messages.map((message) => message.text).join("\n")}</div>
    </>
  );
}

/** 開始日を入れなかったときは、元の開始日と合わない終了日も入れない */
export const RejectRelated = meta.story({
  render: () => <RelatedDates />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "送る" }));
    await waitFor(() => expect(canvas.getByRole("log")).toHaveTextContent("「終了日」には入れていません。開始日より後の日付にしてください。"));
    await expect(canvas.getByRole("log")).toHaveTextContent("「開始日」には入れていません。2030 年より後の日付にしてください。");
    await expect(canvas.getByRole("status")).toHaveTextContent("2030-05-10 / 空");
  },
});

export const SkipAndUndo = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { app, prompt } = parts(canvas);
    await userEvent.click(prompt.getByRole("button", { name: "あとで" }));
    await expect(app.getByText("あとで")).toBeVisible();
    await choose(prompt, "製造");
    await expect(askingLabel(canvasElement)).toContain("担当者の名前");

    await userEvent.click(prompt.getByRole("button", { name: "ひとつ前の答えを取り消す" }));
    await expect(app.getByLabelText("業種")).toHaveValue("");
    await expect(askingLabel(canvasElement)).toContain("業種");
  },
});

export const InvalidAnswer = meta.story({
  play: async ({ canvas }) => {
    const { app, prompt } = parts(canvas);
    const both = [prompt.getByLabelText("会社名"), app.getByLabelText("会社名")] as const;
    await userEvent.click(prompt.getByRole("button", { name: "次へ" }));
    for (const input of both) await expect(input).toHaveAccessibleDescription("まだ入っていません。");
    await waitFor(() => expect(both[0]).toHaveFocus());
    await userEvent.type(both[0], "青");
    for (const input of both) await expect(input).toBeValid();
  },
});

/** 任意の項目は空のまま進める。間違いのある値を残して進むと、理由を両方に出す */
export const LeaveInvalid = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { app, prompt } = parts(canvas);
    const later = () => userEvent.click(prompt.getByRole("button", { name: "あとで" }));
    const next = () => userEvent.click(prompt.getByRole("button", { name: "次へ" }));
    const skipTo = async (label: string) => {
      while (!askingLabel(canvasElement)!.startsWith(label)) await later();
    };
    await skipTo("Web サイト");
    await next();
    await expect(askingLabel(canvasElement)).toContain("出展する製品");

    await skipTo("小間の数");
    await userEvent.type(prompt.getByLabelText("小間の数"), "20");
    await later();
    await expect(app.getByText("10 以下の数字を入れてください。")).toBeVisible();

    // ほかの欄を直して間違いがなくなったら、表示も消える
    await userEvent.type(app.getByLabelText("搬入する日"), "2030-05-10");
    await skipTo("搬出する日");
    await userEvent.type(prompt.getByLabelText("搬出する日"), "2030-05-01");
    await next();
    await expect(app.getByText("搬入する日より後の日付にしてください。")).toBeVisible();
    await userEvent.clear(app.getByLabelText("搬入する日"));
    await userEvent.type(app.getByLabelText("搬入する日"), "2030-04-20");
    await expect(app.queryByText("搬入する日より後の日付にしてください。")).toBeNull();
  },
});

/** 「あとで」の返答を待つ間に別の欄を打っていても、入った知らせを出す */
export const EditOtherWhileSkipping = meta.story({
  play: async ({ canvas }) => {
    const { app, log, composer } = parts(canvas);
    await userEvent.type(composer, "あとで{Enter}");
    await userEvent.type(app.getByLabelText("担当者の名前"), "佐藤");
    await waitFor(() => expect(canvas.queryByText("考えています…")).toBeNull(), { timeout: 3000 });
    await userEvent.tab();
    await expect(log).toHaveTextContent("アプリ画面で「担当者の名前」が入りました: 佐藤");
  },
});

/** どの種類の項目でも、チャットとアプリ画面に同じ部品が出る */
export const SameFields = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { prompt } = parts(canvas);
    // 自動で付く id と、画面の状態は比べない
    const shape = (element: Element) =>
      [element, ...element.querySelectorAll("*")].map((item) => `${item.tagName} ${item.getAttribute("class")} ${item.getAttribute("name")}`);
    let count = 0;
    while (askingLabel(canvasElement)) {
      const app = canvasElement.querySelector("[data-asking=true]")!.lastElementChild!;
      const chat = canvas.getByRole("group", { name: "質問への答え" }).querySelector("form")!.firstElementChild!;
      await expect(chat.textContent).toBe(app.textContent);
      await expect(shape(chat)).toEqual(shape(app));
      await userEvent.click(prompt.getByRole("button", { name: "あとで" }));
      count += 1;
    }
    await expect(count).toBeGreaterThan(15);
  },
});

/** チャットで打ちかけたままアプリ画面の別の欄に入れても、打った値は残る */
export const LeaveChatHalfway = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { app, log, prompt } = parts(canvas);
    await userEvent.type(prompt.getByLabelText("会社名"), "みなと");
    await userEvent.type(app.getByLabelText("担当者の名前"), "佐藤");
    await userEvent.tab();
    await expect(app.getByLabelText("会社名")).toHaveValue("みなと");
    await expect(log).toHaveTextContent("みなと");
    await expect(askingLabel(canvasElement)).toContain("業種");

    // 打ちかけた値は、前の答えと一緒に取り消す
    await userEvent.selectOptions(prompt.getByRole("combobox"), "製造");
    await userEvent.click(prompt.getByRole("button", { name: "ひとつ前の答えを取り消す" }));
    await expect(app.getByLabelText("会社名")).toHaveValue("");
    await expect(app.getByLabelText("業種")).toHaveValue("");
    await expect(askingLabel(canvasElement)).toContain("会社名");
  },
});

/** 質問に答えずに聞き返しても、質問は残る */
export const AskBack = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { log, composer } = parts(canvas);
    await userEvent.type(composer, "1 小間の広さは?{Enter}");
    await waitFor(() => expect(log).toHaveTextContent("3 m × 3 m"), { timeout: 3000 });
    await expect(askingLabel(canvasElement)).toContain("会社名");
    // 答えとして読めない文は、入れない
    await userEvent.type(composer, "会社名は 青葉商事{Enter}");
    await waitFor(() => expect(askingLabel(canvasElement)).toContain("業種"), { timeout: 3000 });
    await userEvent.type(composer, "わたあめ{Enter}");
    await waitFor(() => expect(log).toHaveTextContent("「業種」に入れる値を読み取れませんでした"), { timeout: 3000 });
  },
});

/** 最後まで進み、後に回した項目を残したまま保存する */
export const Finish = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const { app, log, prompt } = parts(canvas);
    await useLastApplication(canvas);
    while (askingLabel(canvasElement)) await userEvent.click(prompt.getByRole("button", { name: "あとで" }));
    await expect(log).toHaveTextContent(/質問は以上です。.*後に回した 11 項目は、アプリ画面でいつでも入れられます。/);

    await userEvent.click(app.getByRole("button", { name: "保存する" }));
    await waitFor(() => expect(app.getByRole("status")).toHaveTextContent("保存しました。"), { timeout: 3000 });
    // 保存したら、確かめ終わったとみなす
    await expect(app.queryByText("前回の申込から")).toBeNull();
  },
});

export const RestartChat = meta.story({
  play: async ({ canvas }) => {
    const { app, log, prompt } = parts(canvas);
    await userEvent.type(prompt.getByLabelText("会社名"), "みなと製作所{Enter}");
    await userEvent.click(canvas.getByRole("button", { name: "新しいチャット" }));
    await expect(app.getByLabelText("会社名")).toHaveValue("みなと製作所");
    await expect(log).not.toHaveTextContent("会社名を教えて");
    await expect(log).toHaveTextContent("業種はどれですか?");
  },
});

export const Narrow = meta.story({
  globals: { viewport: { value: "mobile1" } },
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas, canvasElement }) => {
    const { prompt } = parts(canvas);
    await userEvent.type(prompt.getByLabelText("会社名"), "みなと製作所{Enter}");
    await userEvent.click(canvas.getByRole("button", { name: "チャット" }));
    const asking = canvasElement.querySelector("[data-asking=true]")!;
    await expect(asking).toBeVisible();
    await waitFor(() => {
      expect(asking.getBoundingClientRect().top).toBeGreaterThan(0);
      expect(asking.getBoundingClientRect().bottom).toBeLessThan(window.innerHeight);
    }, { timeout: 3000 });
  },
});
