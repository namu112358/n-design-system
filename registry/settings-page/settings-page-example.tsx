"use client";

import { Field, FieldDescription, FieldError, FieldLabel, Input, Textarea } from "@n-design-system/ui";
import { useRef, useState } from "react";

import {
  SettingsForm,
  SettingsPage,
  SettingsSection,
  SettingsValues,
  type SaveResult,
} from "./settings-page";

// ここから下はダミーのデータと動作。入力の検査と保存は、アプリのものに置き換える

type Values = Record<string, string>;
type Errors = Record<string, string | undefined>;

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function useSettings(initial: Values, validate: (values: Values) => Errors, save: (values: Values) => Promise<unknown>) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<SaveResult | null>(null);
  const inputs = useRef<Record<string, HTMLElement | null>>({});

  return {
    errors,
    form: {
      isSaving,
      result,
      onSubmit: async () => {
        const found = validate(values);
        setErrors(found);
        setResult(null);
        const firstInvalid = Object.keys(values).find((name) => found[name]);
        if (firstInvalid) {
          inputs.current[firstInvalid]?.focus();
          return;
        }
        setIsSaving(true);
        try {
          await save(values);
          setResult({ tone: "success", text: "保存しました。" });
        } catch {
          setResult({ tone: "error", text: "保存できませんでした。もう一度お試しください。" });
        } finally {
          setIsSaving(false);
        }
      },
    },
    input: (name: string) => ({
      name,
      value: values[name],
      readOnly: isSaving,
      ref: (element: HTMLElement | null) => {
        inputs.current[name] = element;
      },
      onChange: (event: { target: { value: string } }) => {
        const { value } = event.target;
        setValues((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
        setResult(null);
      },
    }),
  };
}

const company = { name: "青葉商事株式会社", address: "" };
const notification = { email: "info@example.com" };

type SettingsPageExampleProps = { canEdit?: boolean; onSave?: (values: Values) => Promise<unknown> };

export function SettingsPageExample({ canEdit = true, onSave = wait }: SettingsPageExampleProps) {
  return (
    <SettingsPage title="設定">
      <SettingsSection title="会社の情報" description="請求書と、お客様に送るメールに表示します。">
        {canEdit ? (
          <CompanyForm onSave={onSave} />
        ) : (
          <SettingsValues
            items={[
              { label: "会社名", value: company.name },
              { label: "住所", value: company.address },
            ]}
          />
        )}
      </SettingsSection>
      <SettingsSection title="通知">
        {canEdit ? (
          <NotificationForm onSave={onSave} />
        ) : (
          <SettingsValues items={[{ label: "通知の送り先", value: notification.email }]} />
        )}
      </SettingsSection>
      <SettingsSection title="契約" description="変更するときは、担当者にご連絡ください。">
        <SettingsValues
          items={[
            { label: "プラン", value: "ビジネス" },
            { label: "次の更新日", value: "2027 年 4 月 1 日" },
          ]}
        />
      </SettingsSection>
    </SettingsPage>
  );
}

function CompanyForm({ onSave }: { onSave: (values: Values) => Promise<unknown> }) {
  const { form, errors, input } = useSettings(
    company,
    ({ name }) => ({ name: name?.trim() ? undefined : "会社名を入力してください。" }),
    onSave,
  );
  return (
    <SettingsForm {...form}>
      <Field invalid={!!errors.name}>
        <FieldLabel required>会社名</FieldLabel>
        <Input required autoComplete="organization" {...input("name")} />
        <FieldError>{errors.name}</FieldError>
      </Field>
      <Field>
        <FieldLabel>住所</FieldLabel>
        <Textarea {...input("address")} />
        <FieldDescription>請求書の差出人の欄に表示します。</FieldDescription>
      </Field>
    </SettingsForm>
  );
}

function NotificationForm({ onSave }: { onSave: (values: Values) => Promise<unknown> }) {
  const { form, errors, input } = useSettings(
    notification,
    ({ email }) => ({ email: email?.includes("@") ? undefined : "「@」を含めて入力してください。" }),
    onSave,
  );
  return (
    <SettingsForm {...form}>
      <Field invalid={!!errors.email}>
        <FieldLabel required>通知の送り先</FieldLabel>
        <Input required inputMode="email" autoComplete="email" {...input("email")} />
        <FieldError>{errors.email}</FieldError>
      </Field>
    </SettingsForm>
  );
}
