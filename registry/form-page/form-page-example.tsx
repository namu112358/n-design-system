"use client";

import { Checkbox } from "@n-design-system/ui";
import { useState } from "react";

import { FormPage, FormPageSection } from "./form-page";
import {
  FormPageField,
  isEmpty,
  isVisible,
  keysOf,
  type FieldDef,
  type FormValue,
  type FormValues,
} from "./form-page-field";

// ここから下はダミーのデータと動作。項目の定義、入力の検査、保存は、アプリのものに置き換える

type SectionDef = { id: string; title: string; description?: string; fields: FieldDef[] };

const options = (...labels: string[]) => labels.map((label) => ({ value: label, label }));
const yesNo = [
  { value: "yes", label: "あり" },
  { value: "no", label: "なし" },
];

export const sections: SectionDef[] = [
  {
    id: "exhibitor",
    title: "出展者",
    fields: [
      { id: "company", label: "会社名", type: "text", autoComplete: "organization" },
      { id: "industry", label: "業種", type: "select", options: options("製造", "情報通信", "小売", "そのほか") },
      { id: "person", label: "担当者の名前", type: "text", autoComplete: "name" },
      { id: "tel", label: "電話番号", type: "text", inputMode: "tel", autoComplete: "tel" },
      { id: "email", label: "メールアドレス", type: "text", inputMode: "email", autoComplete: "email" },
      { id: "site", label: "Web サイト", type: "text", inputMode: "url", optional: true },
    ],
  },
  {
    id: "exhibit",
    title: "出展の内容",
    description: "会場の案内図とイベントのサイトに載ります。",
    fields: [
      { id: "product", label: "出展する製品", type: "text" },
      { id: "summary", label: "紹介文", type: "textarea", hint: "100 文字くらいで書いてください。" },
      { id: "fields", label: "分野", type: "checkboxes", options: options("省エネ", "防災", "物流", "教育", "医療") },
      { id: "sale", label: "会場での販売", type: "radio", options: yesNo },
      { id: "fire", label: "火気の使用", type: "radio", options: yesNo },
      { id: "fireUse", label: "火気の用途", type: "text", showWhen: (values) => values.fire === "yes" },
    ],
  },
  {
    id: "booth",
    title: "ブース",
    fields: [
      { id: "size", label: "小間の数", type: "number", unit: "小間", max: 10, hint: "1 小間は 3 m × 3 m です。" },
      { id: "wall", label: "壁", type: "radio", options: options("白い壁", "壁なし") },
      { id: "power", label: "電源の使用", type: "radio", options: yesNo },
      { id: "watt", label: "使う電力", type: "number", unit: "W", showWhen: (values) => values.power === "yes" },
      { id: "budget", label: "装飾の予算", type: "number", unit: "円" },
    ],
  },
  {
    id: "schedule",
    title: "日程と人数",
    fields: [
      { id: "moveIn", label: "搬入する日", type: "date" },
      { id: "moveOut", label: "搬出する日", type: "date" },
      {
        id: "staff",
        label: "会場に来る人数",
        hint: "来ない日は 0 を入れてください。Enter と上下の矢印で、隣の行へ移れます。",
        type: "grid",
        unit: "人",
        rowLabel: "日",
        rows: options("1 日目", "2 日目", "3 日目"),
        columns: options("説明", "受付", "設営"),
      },
    ],
  },
];

const initialValues: FormValues = {
  company: "青葉商事株式会社",
  industry: "製造",
  person: "佐藤 花子",
  tel: "03-0000-0000",
  email: "sato@example.com",
  product: "持ち運べる蓄電池",
  fields: ["省エネ", "防災"],
  power: "yes",
  budget: 1200000,
  "staff.1 日目.説明": 4,
  "staff.1 日目.受付": 2,
  "staff.1 日目.設営": 6,
};

export type Errors = Record<string, string | undefined>;

function rangeError(field: FieldDef, value: FormValue | undefined) {
  // 年を 2 桁で入れると、0030 年などになる
  if (field.type === "date" && value && value < "1900") return "年は 4 桁で、月と日も入れてください。";
  if (typeof value !== "number") return;
  if (value < 0) return "0 以上の数字を入れてください。";
  if (field.type === "number" && field.max && value > field.max) return `${field.max} 以下の数字を入れてください。`;
}

/** 未入力は間違いにしない。入れた値だけを確かめる */
export function checkValues(values: FormValues): Errors {
  const errors: Errors = {};
  // 絞り込みで隠れている欄もあるので、範囲は値で確かめる
  for (const field of sections.flatMap((section) => section.fields)) {
    if (!isVisible(field, values)) continue;
    for (const key of keysOf(field)) {
      const error = rangeError(field, values[key]);
      if (error) errors[key] = error;
    }
  }
  const { email, moveIn, moveOut } = values;
  if (typeof email === "string" && email && !/^\S+@\S+$/.test(email)) {
    errors.email = "メールアドレスは name@example.com の形で入れてください。";
  }
  if (moveIn && moveOut && moveOut < moveIn) errors.moveOut = "搬入する日より後の日付にしてください。";
  return errors;
}

export function validate(values: FormValues, form: HTMLFormElement): Errors {
  const errors = checkValues(values);
  // 途中まで入れた日付は値が空になるので、欄に聞く
  for (const input of form.querySelectorAll<HTMLInputElement>("input[type=date]")) {
    if (input.validity.badInput) errors[input.name] = "年は 4 桁で、月と日も入れてください。";
  }
  return errors;
}

export const save = (_values: FormValues) => new Promise((resolve) => setTimeout(resolve, 600));

export const emptyKeys = (field: FieldDef, values: FormValues) =>
  field.optional || !isVisible(field, values) ? [] : keysOf(field).filter((key) => isEmpty(values[key]));

function useFormPage() {
  const [values, setValues] = useState(initialValues);
  const [savedValues, setSavedValues] = useState(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const visibleKeys = sections.flatMap((section) =>
    section.fields.filter((field) => isVisible(field, values)).flatMap(keysOf),
  );

  return {
    values,
    errors,
    isSaving,
    result,
    changeCount: visibleKeys.filter(
      (key) => JSON.stringify(values[key] ?? "") !== JSON.stringify(savedValues[key] ?? ""),
    ).length,
    change: (key: string, value: FormValue) => {
      setValues((current) => ({ ...current, [key]: value }));
      setErrors((current) => ({ ...current, [key]: undefined }));
      setResult(null);
    },
    submit: async (form: HTMLFormElement) => {
      const found = validate(values, form);
      const count = Object.keys(found).length;
      setErrors(found);
      setResult(count > 0 ? { tone: "error", text: `保存していません。${count} か所を直してください。` } : null);
      if (count > 0) return;
      setIsSaving(true);
      try {
        await save(values);
        setSavedValues(values);
        setResult({ tone: "success", text: "保存しました。" });
      } catch {
        setResult({ tone: "error", text: "保存できませんでした。もう一度お試しください。" });
      } finally {
        setIsSaving(false);
      }
    },
  };
}

export function FormPageExample({ title }: { title?: string }) {
  const { values, errors, change, submit, ...state } = useFormPage();
  // 絞り込んだときに入力済みだった項目。入力した途端に消えないように、その場で決めておく
  const [hiddenIds, setHiddenIds] = useState<string[] | null>(null);

  const allFields = sections.flatMap((section) => section.fields);
  const required = allFields.filter((field) => !field.optional && isVisible(field, values));
  const total = required.flatMap(keysOf).length;
  const remaining = required.flatMap((field) => emptyKeys(field, values)).length;

  const answeredIds = () =>
    allFields
      .filter((field) => isVisible(field, values) && emptyKeys(field, values).length === 0)
      .map((field) => field.id);
  const errorKeys = (field: FieldDef) => keysOf(field).filter((key) => errors[key]);
  // 直す所のある項目は、いつも出す
  const isShown = (field: FieldDef) =>
    isVisible(field, values) && (!hiddenIds?.includes(field.id) || errorKeys(field).length > 0);
  const shownSections = sections.map((section) => ({ ...section, fields: section.fields.filter(isShown) }));

  return (
    <FormPage
      {...state}
      title={title}
      progress={{ done: total - remaining, total }}
      sections={sections.map((section) => ({
        id: section.id,
        title: section.title,
        remaining: section.fields.flatMap((field) => emptyKeys(field, values)).length,
        errorCount: section.fields.flatMap(errorKeys).length,
      }))}
      onSubmit={submit}
      toolbar={
        <label className="flex w-fit items-center gap-2 text-sm">
          <Checkbox
            checked={!!hiddenIds}
            onCheckedChange={(checked) => setHiddenIds(checked ? answeredIds() : null)}
          />
          未入力の項目だけを表示
        </label>
      }
    >
      {shownSections.map(({ fields, ...section }) => (
        <FormPageSection key={section.id} {...section}>
          {fields.length === 0 && <p className="text-muted-foreground text-sm">すべて入力済みです。</p>}
          {fields.map((field) => (
            <FormPageField
              key={field.id}
              field={field}
              values={values}
              errors={errors}
              onChange={(key, value) => {
                // 間違いがあって出てきた項目も、直し始めた途端に消えないようにする
                setHiddenIds((ids) => ids?.filter((id) => id !== field.id) ?? null);
                change(key, value);
              }}
            />
          ))}
        </FormPageSection>
      ))}
    </FormPage>
  );
}
