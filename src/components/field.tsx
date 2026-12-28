"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { cn } from "../lib/utils.js"

/**
 * 入力欄 1 つ分の枠。中の FieldLabel、FieldDescription、FieldError を、読み上げ用の属性で入力欄に結び付ける。
 * 入力欄は Input、Textarea、Base UI の入力部品を置く。ほかの要素は FieldControl の render に渡す。
 */
function Field({
  className,
  ...props
}: Omit<FieldPrimitive.Root.Props, "className"> & { className?: string }) {
  return (
    <FieldPrimitive.Root
      data-slot="field"
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  required = false,
  children,
  ...props
}: Omit<FieldPrimitive.Label.Props, "className"> & {
  className?: string
  /** 「必須」と表示する。入力欄にも required を付ける */
  required?: boolean
}) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
      {required && (
        // 読み上げは入力欄の required が伝える
        <span aria-hidden="true" className="text-xs text-destructive">
          必須
        </span>
      )}
    </FieldPrimitive.Label>
  )
}

/** Checkbox や RadioGroupItem と、その FieldLabel を 1 組ずつ囲む */
function FieldItem({
  className,
  ...props
}: Omit<FieldPrimitive.Item.Props, "className"> & { className?: string }) {
  return (
    <FieldPrimitive.Item
      data-slot="field-item"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

/** select など、ほかの要素を入力欄にする。例: <FieldControl render={<select />} /> */
function FieldControl(props: FieldPrimitive.Control.Props) {
  return <FieldPrimitive.Control data-slot="field-control" {...props} />
}

function FieldDescription({
  className,
  ...props
}: Omit<FieldPrimitive.Description.Props, "className"> & {
  className?: string
}) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

/** エラーの文。中身がなければ何も出さない。Field の invalid と一緒に使う */
function FieldError({
  className,
  children,
  ...props
}: Omit<FieldPrimitive.Error.Props, "className" | "match"> & {
  className?: string
}) {
  if (!children) return null
  return (
    <FieldPrimitive.Error
      match
      data-slot="field-error"
      className={cn("text-sm text-destructive", className)}
      {...props}
    >
      {children}
    </FieldPrimitive.Error>
  )
}

export { Field, FieldItem, FieldLabel, FieldControl, FieldDescription, FieldError }
