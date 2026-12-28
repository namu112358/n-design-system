"use client";

import { FilePenIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AiWorkspace } from "@/components/ai-workspace";
import { FormPage, FormPageSection } from "@/components/form-page";
import { checkValues, emptyKeys, save, sections, validate, type Errors } from "@/components/form-page-example";
import { isEmpty, isVisible, keysOf, type FieldDef, type FormValue, type FormValues } from "@/components/form-page-field";

import { ChatFormField, ChatFormPrompt } from "./chat-form";
import { useChatForm, type ChatForm, type ChatFormOptions, type ChatFormReply } from "./use-chat-form";

// ここから下はダミーのデータと動作。項目の定義、返答、保存は、アプリのものに置き換える

const fields = sections.flatMap((section) => section.fields);

const USE_LAST = "前回の申込と同じ内容を入れる";

const questions: ChatFormOptions["questions"] = {
  company: { text: "会社名を教えてください。前回の申込があれば、まとめて入れることもできます。", suggestions: [USE_LAST] },
  industry: { text: "業種はどれですか?" },
  person: { text: "当日までの連絡を受ける、担当者の名前を教えてください。" },
  site: { text: "Web サイトはありますか? 無ければ「あとで」で進めます。" },
  product: { text: "どの製品を出展しますか?" },
  summary: { text: "製品の紹介文を書いてください。", suggestions: ["紹介文はどこに載る?"] },
  fields: { text: "製品の分野を選んでください。いくつでも選べます。" },
  sale: { text: "会場で製品を販売しますか?" },
  fire: { text: "火気を使いますか?", suggestions: ["火気には何が入る?"] },
  fireUse: { text: "火気を何に使いますか?" },
  size: { text: "小間はいくつ要りますか?", suggestions: ["1 小間の広さは?"] },
  wall: { text: "ブースの壁はどうしますか?" },
  power: { text: "電源を使いますか?" },
  watt: { text: "使う電力は何 W ですか?" },
  moveIn: { text: "いつ搬入しますか?" },
  moveOut: { text: "いつ搬出しますか?" },
  staff: { text: "会場に来る人数を、日ごとに教えてください。" },
};

const answers: Record<string, string> = {
  "紹介文はどこに載る?": "会場の案内図とイベントのサイトに載ります。",
  "火気には何が入る?": "ガスこんろ、ろうそくなど、火の出るものです。電気の調理器具は入りません。",
  "1 小間の広さは?": "1 小間は 3 m × 3 m です。",
};

const lastApplication: FormValues = {
  company: "青葉商事株式会社",
  industry: "製造",
  person: "佐藤 花子",
  tel: "03-0000-0000",
  email: "sato@example.com",
  product: "持ち運べる蓄電池",
  fields: ["省エネ", "防災"],
};

/** 文から、項目に入れる値を読み取る */
function readValue(field: FieldDef, text: string): FormValue {
  if ("options" in field) {
    const word = { はい: "あり", いいえ: "なし" }[text] ?? text;
    const chosen = field.options.filter((option) => word.includes(option.label)).map((option) => option.value);
    return field.type === "checkboxes" ? chosen : (chosen[0] ?? null);
  }
  const normalized = text.normalize("NFKC");
  switch (field.type) {
    case "number": {
      const [digits] = normalized.replaceAll(",", "").match(/-?\d+(\.\d+)?/) ?? [];
      return digits ? Number(digits) : null;
    }
    case "date": {
      const [, year, month = "", day = ""] = normalized.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/) ?? [];
      return year ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : null;
    }
    case "grid":
      return null;
    default:
      return text;
  }
}

/** 決まった返答をする。AI につなぐときは、この関数を置き換える */
async function reply(text: string, { field }: { field?: FieldDef }): Promise<ChatFormReply> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  if (answers[text]) return { text: answers[text] };
  if (text === USE_LAST) {
    return {
      text: "前回の申込から入れました。変わった所があれば、アプリ画面で直してください。",
      values: lastApplication,
      source: "前回の申込",
    };
  }
  if (/^(あとで|わからない|分からない)/.test(text)) return { skip: true };
  if (/[?？]$/.test(text)) return { text: "これは見本なので、決まった質問にだけ答えます。" };

  // 「小間の数を 3 にして」のように項目名で始まる文は、その項目に入れる
  const named = fields.find((item) => text.startsWith(item.label));
  const target = named ?? field;
  if (!target) return { text: "直したい所は「小間の数を 3 にして」のように書いてください。" };
  const words = named
    ? text
        .slice(named.label.length)
        .replace(/^[\sをはが、:：]+/, "")
        .replace(/に(して|変えて|変更して|直して)(ください)?。?$/, "")
        .trim()
    : text;
  const value = readValue(target, words);
  if (isEmpty(value)) {
    return { text: `「${target.label}」に入れる値を読み取れませんでした。上の欄か、アプリ画面で入れてください。` };
  }
  return { values: { [target.id]: value } };
}

export function ChatFormExample() {
  const form = useChatForm({
    fields,
    questions,
    greeting:
      "出展の申込を、質問に答えながら入れていきます。答えはアプリ画面に入ります。アプリ画面に直接入れた所は、聞かずに飛ばします。",
    check: checkValues,
    reply,
  });
  const askingSection = sections.find((section) => section.fields.some((field) => field.id === form.asking?.id));

  return (
    <AiWorkspace
      title="イベントの出展申込"
      menu={[{ id: "apply", label: "出展の申込", icon: FilePenIcon }]}
      activeMenuId="apply"
      onMenuSelect={() => {}}
      history={[{ label: "今日", chats: [{ id: "apply", title: "出展の申込を入れる" }] }]}
      activeChatId="apply"
      onChatSelect={() => {}}
      onNewChat={form.restart}
      userName="山田 花子"
      onOpenAccount={() => {}}
      onSignOut={() => {}}
      chatTitle="出展の申込を入れる"
      messages={form.messages}
      isResponding={form.isResponding}
      chatPrompt={<ChatFormPrompt form={form} sectionTitle={askingSection?.title} />}
      onSend={form.send}
      inputNote="見本なので、返答は決まった文です。「小間の数を 3 にして」のようにも書けます。"
      // 狭い画面では、アプリ画面が出たときに、聞いている項目を見せる
      onChatOpenChange={(open) => !open && form.revealAsking()}
    >
      <ApplicationForm form={form} />
    </AiWorkspace>
  );
}

/** values は、結果を出したときの値。変わったら結果を消す */
type SaveResult = { tone: "success" | "error"; text: string; values: FormValues; errors: Errors };

function ApplicationForm({ form }: { form: ChatForm }) {
  const { values } = form;
  const [savedValues, setSavedValues] = useState<FormValues>({});
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<SaveResult | null>(null);

  // 保存している間に変わった値
  const latest = useRef(values);
  useEffect(() => {
    latest.current = values;
  }, [values]);

  const visible = fields.filter((field) => isVisible(field, values));
  const required = visible.filter((field) => !field.optional);
  const total = required.flatMap(keysOf).length;
  const remaining = required.flatMap((field) => emptyKeys(field, values)).length;
  // チャットからも値が変わるので、保存したときの値と比べて、直した所の間違いを消す
  const errors = Object.fromEntries(
    Object.entries(result?.errors ?? {}).filter(([key]) => values[key] === result?.values[key]),
  );

  async function submit(element: HTMLFormElement) {
    const found = validate(values, element);
    const count = Object.values(found).filter(Boolean).length;
    if (count > 0) {
      setResult({ tone: "error", text: `保存していません。${count} か所を直してください。`, values, errors: found });
      return;
    }
    setIsSaving(true);
    try {
      await save(values);
      setSavedValues(values);
      form.confirmSources();
      setResult({ tone: "success", text: "保存しました。", values: latest.current, errors: {} });
    } catch {
      setResult({ tone: "error", text: "保存できませんでした。もう一度お試しください。", values: latest.current, errors: {} });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <FormPage
      progress={{ done: total - remaining, total }}
      sections={sections.map((section) => ({
        id: section.id,
        title: section.title,
        remaining: section.fields.flatMap((field) => emptyKeys(field, values)).length,
        errorCount: section.fields.flatMap(keysOf).filter((key) => errors[key]).length,
      }))}
      changeCount={
        visible.flatMap(keysOf).filter((key) => JSON.stringify(values[key] ?? "") !== JSON.stringify(savedValues[key] ?? "")).length
      }
      isSaving={isSaving}
      result={result?.values === values ? result : null}
      onSubmit={submit}
    >
      {sections.map((section) => (
        <FormPageSection key={section.id} id={section.id} title={section.title} description={section.description}>
          {section.fields
            .filter((field) => isVisible(field, values))
            .map((field) => (
              <ChatFormField key={field.id} form={form} field={field} errors={errors} />
            ))}
        </FormPageSection>
      ))}
    </FormPage>
  );
}
