"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { NumberField } from "@base-ui/react/number-field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group.js"

export type NumberInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step" | "size"
> & {
  /** 空は null。0 とは分ける */
  value: number | null
  onValueChange: (value: number | null) => void
  /** 範囲の外の数字も、そのまま返す。直してもらうかは、使う側の検査で決める */
  min?: number
  max?: number
  /** 欄の右に出す単位。Field の中では、欄の説明としても読み上げる */
  unit?: string
}

/** 数字の入力欄。3 桁ごとに区切り、全角で打った数字も受け付ける */
function NumberInput({
  value,
  onValueChange,
  min,
  max,
  unit,
  className,
  id,
  name,
  disabled,
  readOnly,
  required,
  ref,
  ...props
}: NumberInputProps) {
  return (
    <NumberField.Root
      {...{ id, name, value, min, max, disabled, readOnly, required }}
      // 打った数字を、知らせずに範囲の端へ書き換えない
      allowOutOfRange
      inputRef={ref}
      locale="ja-JP"
      onValueChange={(next) => onValueChange(next)}
      render={<InputGroup data-slot="number-input" className={className} />}
    >
      <NumberField.Input
        // 既定の値は英語で読み上げられる
        aria-roledescription={undefined}
        render={<InputGroupInput className="text-right tabular-nums" />}
        {...props}
      />
      {unit && (
        <InputGroupAddon align="inline-end">
          <FieldPrimitive.Description render={<span />}>
            {unit}
          </FieldPrimitive.Description>
        </InputGroupAddon>
      )}
    </NumberField.Root>
  )
}

export { NumberInput }
