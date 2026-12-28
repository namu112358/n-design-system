"use client";

import {
  Checkbox,
  CheckboxGroup,
  Field,
  FieldError,
  FieldItem,
  FieldLabel,
  Input,
  NativeSelect,
  NumberInput,
  RadioGroup,
  RadioGroupItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
} from "@n-design-system/ui";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";

import { FormPageItem } from "./form-page";

export type FormValue = string | number | string[] | null;
export type FormValues = Record<string, FormValue | undefined>;

type Option = { value: string; label: string };
type GridDef = { type: "grid"; rowLabel: string; rows: Option[]; columns: Option[]; unit: string };

/** 項目の定義。種類を増やすときは、ここと FieldInput に足す */
export type FieldDef = {
  id: string;
  label: string;
  hint?: string;
  /** 空のままでよい項目。未入力に数えない */
  optional?: boolean;
  /** ほかの答えによって出す項目 */
  showWhen?: (values: FormValues) => boolean;
} & (
  | ({ type: "text" } & Pick<ComponentProps<"input">, "inputMode" | "autoComplete">)
  | { type: "textarea" | "date" }
  | { type: "number"; unit?: string; max?: number }
  | { type: "select" | "radio" | "checkboxes"; options: Option[] }
  | GridDef
);

const cellKey = (id: string, row: Option, column: Option) => `${id}.${row.value}.${column.value}`;

/** 項目の値を入れるキー。表は、欄ごとに 1 つ持つ */
export function keysOf(field: FieldDef) {
  if (field.type !== "grid") return [field.id];
  return field.rows.flatMap((row) => field.columns.map((column) => cellKey(field.id, row, column)));
}

export function isEmpty(value: FormValue | undefined) {
  return value == null || value === "" || (Array.isArray(value) && value.length === 0);
}

/** ほかの答えによって出す項目を、いま出すか */
export const isVisible = (field: FieldDef, values: FormValues) => field.showWhen?.(values) ?? true;

type FormPageFieldProps = {
  field: FieldDef;
  values: FormValues;
  /** キーごとの間違い */
  errors: Record<string, string | undefined>;
  onChange: (key: string, value: FormValue) => void;
  /** 「未入力」「任意」の代わりに出す印 */
  badge?: ReactNode;
};

export function FormPageField({ field, values, errors, onChange, badge }: FormPageFieldProps) {
  if (field.type === "grid") return <NumberGrid {...{ field, values, errors, onChange, badge }} />;
  return (
    <FormPageItem
      label={field.label}
      hint={field.hint}
      error={errors[field.id]}
      optional={field.optional}
      isEmpty={isEmpty(values[field.id])}
      badge={badge}
      isGroup={field.type === "radio" || field.type === "checkboxes"}
    >
      <FieldInput field={field} value={values[field.id] ?? null} onChange={(value) => onChange(field.id, value)} />
    </FormPageItem>
  );
}

type FieldInputProps = {
  field: Exclude<FieldDef, GridDef>;
  value: FormValue;
  onChange: (value: FormValue) => void;
};

/** 種類に合わせた入力欄だけを出す。項目名は、Field で囲んで付ける */
export function FieldInput({ field, value, onChange }: FieldInputProps) {
  const text = {
    name: field.id,
    value: typeof value === "string" ? value : "",
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  switch (field.type) {
    case "text":
      return <Input {...text} inputMode={field.inputMode} autoComplete={field.autoComplete} className="max-w-md" />;
    case "date":
      return <Input {...text} type="date" max="9999-12-31" className="w-44" />;
    case "textarea":
      return <Textarea {...text} className="max-w-md" />;
    case "number":
      return (
        <NumberInput
          name={field.id}
          value={typeof value === "number" ? value : null}
          onValueChange={onChange}
          min={0}
          max={field.max}
          unit={field.unit}
          className="w-44"
        />
      );
    case "select":
      return (
        <NativeSelect {...text}>
          <option value="">選んでください</option>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      );
    case "radio":
      return (
        <RadioGroup value={value} onValueChange={onChange} className="flex min-h-8 flex-wrap items-center gap-x-6">
          {field.options.map((option) => (
            <FieldItem key={option.value}>
              <RadioGroupItem value={option.value} />
              <FieldLabel className="font-normal">{option.label}</FieldLabel>
            </FieldItem>
          ))}
        </RadioGroup>
      );
    case "checkboxes":
      return (
        <CheckboxGroup
          value={Array.isArray(value) ? value : []}
          // 選んだ順ではなく、並んでいる順で持つ
          onValueChange={(next) =>
            onChange(field.options.map((option) => option.value).filter((option) => next.includes(option)))
          }
          className="flex min-h-8 flex-wrap items-center gap-x-6"
        >
          {field.options.map((option) => (
            <FieldItem key={option.value}>
              <Checkbox value={option.value} />
              <FieldLabel className="font-normal">{option.label}</FieldLabel>
            </FieldItem>
          ))}
        </CheckboxGroup>
      );
  }
}

/** 表計算と同じように、上下の矢印と Enter で、同じ列の隣の行へ移る */
function moveByRow(event: KeyboardEvent<HTMLTableElement>) {
  const step = { ArrowUp: -1, ArrowDown: 1, Enter: 1 }[event.key];
  // 日本語入力の変換を決める Enter では移らない
  if (!step || event.nativeEvent.isComposing) return;
  const cell = (event.target as HTMLElement).closest("td");
  const row = cell?.closest("tr");
  if (!cell || !row) return;
  event.preventDefault();
  const next = event.currentTarget.rows[row.rowIndex + step]?.cells[cell.cellIndex]?.querySelector("input");
  next?.focus();
  next?.select();
}

type NumberGridProps = Pick<FormPageFieldProps, "values" | "errors" | "onChange" | "badge"> & { field: FieldDef & GridDef };

/** 行と列のある数字の表 */
function NumberGrid({ field, values, errors, onChange, badge }: NumberGridProps) {
  const sum = (column: Option) =>
    field.rows.reduce((total, row) => total + Number(values[cellKey(field.id, row, column)] ?? 0), 0);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium">
          {field.label}
          <span className="text-muted-foreground font-normal">(単位: {field.unit})</span>
        </p>
        {badge}
      </div>
      {field.hint && <p className="text-muted-foreground text-sm">{field.hint}</p>}
      <Table aria-label={field.label} onKeyDownCapture={moveByRow}>
        <TableHeader>
          <TableRow>
            <TableHead>{field.rowLabel}</TableHead>
            {field.columns.map((column) => (
              <TableHead key={column.value} className="text-right">
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {field.rows.map((row) => (
            <TableRow key={row.value}>
              <TableHead scope="row" className="font-normal">
                {row.label}
              </TableHead>
              {field.columns.map((column) => {
                const key = cellKey(field.id, row, column);
                return (
                  <TableCell key={key}>
                    <Field invalid={!!errors[key]}>
                      <NumberInput
                        aria-label={`${row.label} ${column.label}`}
                        name={key}
                        value={(values[key] as number | null | undefined) ?? null}
                        onValueChange={(value) => onChange(key, value)}
                        min={0}
                        className="ml-auto min-w-24"
                      />
                      <FieldError className="text-right">{errors[key]}</FieldError>
                    </Field>
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
          <TableRow>
            <TableHead scope="row">合計</TableHead>
            {field.columns.map((column) => (
              <TableCell key={column.value} className="px-4.5 text-right font-medium tabular-nums">
                {sum(column).toLocaleString("ja-JP")}
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
