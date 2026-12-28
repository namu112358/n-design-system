"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"
import { cn } from "../lib/utils.js"

import { Button } from "./button.js"

type ConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  confirmLabel: string
  cancelLabel?: string
  /** 削除など、取り消せない操作のとき */
  destructive?: boolean
  /** 処理している間は true。ボタンを押せなくし、閉じられないようにする */
  pending?: boolean
  /** 押しても自動では閉じない。処理が終わったら open を false にする */
  onConfirm: () => void
  /** 閉じたあとのフォーカスの移し先。省くと、開く前の要素に戻る。その要素を消すときに渡す */
  finalFocus?: AlertDialogPrimitive.Popup.Props["finalFocus"]
  className?: string
  /** 説明とボタンの間に置く入力欄や知らせ */
  children?: React.ReactNode
}

/** 操作の前の確認。外側を押しても閉じない */
function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "キャンセル",
  destructive = false,
  pending = false,
  onConfirm,
  finalFocus,
  className,
  children,
}: ConfirmDialogProps) {
  return (
    <AlertDialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
    >
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Backdrop className="fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <AlertDialogPrimitive.Popup
          data-slot="confirm-dialog"
          finalFocus={finalFocus}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-xl bg-popover text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
        >
          <div className="flex flex-col gap-4 p-4 wrap-anywhere">
            <div className="flex flex-col gap-1.5">
              <AlertDialogPrimitive.Title className="text-base font-medium">
                {title}
              </AlertDialogPrimitive.Title>
              {description && (
                <AlertDialogPrimitive.Description
                  render={<div />}
                  className="text-muted-foreground"
                >
                  {description}
                </AlertDialogPrimitive.Description>
              )}
            </div>
            {children}
          </div>
          {/* 長いときもボタンを常に見せる。スクロールする範囲の中に置くと、キーボードでも送れる */}
          <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t bg-[color-mix(in_oklab,var(--muted),var(--popover))] p-4 sm:flex-row sm:justify-end">
            <AlertDialogPrimitive.Close
              disabled={pending}
              render={<Button variant="outline" />}
            >
              {cancelLabel}
            </AlertDialogPrimitive.Close>
            {/* 押した直後に無効にしても、フォーカスを残す */}
            <Button
              variant={destructive ? "destructive" : "default"}
              disabled={pending}
              focusableWhenDisabled
              className="data-disabled:pointer-events-none data-disabled:opacity-50"
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertDialogPrimitive.Popup>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  )
}

export { ConfirmDialog, type ConfirmDialogProps }
