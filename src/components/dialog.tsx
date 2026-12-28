"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { XIcon } from "lucide-react"
import { cn } from "../lib/utils.js"

import { Button } from "./button.js"

type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: React.ReactNode
  /** 下の端に並べるボタン。中身が長いときも、常に見える */
  footer?: React.ReactNode
  /** 閉じたあとのフォーカスの移し先。省くと、開く前の要素に戻る。その要素を消すときに渡す */
  finalFocus?: DialogPrimitive.Popup.Props["finalFocus"]
  /** 幅は max-w-* で変える */
  className?: string
  children: React.ReactNode
}

/** 表や入力欄などを、画面に重ねて大きく出す。操作の前の確認には ConfirmDialog を使う */
function Dialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  finalFocus,
  className,
  children,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Popup
          data-slot="dialog"
          finalFocus={finalFocus}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-xl bg-popover text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
        >
          <div className="flex flex-col gap-4 p-4 wrap-anywhere">
            <div className="flex flex-col gap-1.5 pr-8">
              <DialogPrimitive.Title className="text-base font-medium">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description
                  render={<div />}
                  className="text-muted-foreground"
                >
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            {children}
          </div>
          {footer && (
            <div className="sticky bottom-0 mt-auto flex flex-wrap justify-end gap-2 border-t bg-[color-mix(in_oklab,var(--muted),var(--popover))] p-4">
              {footer}
            </div>
          )}
          <DialogPrimitive.Close
            aria-label="閉じる"
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute top-3 right-3"
              />
            }
          >
            <XIcon />
          </DialogPrimitive.Close>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { Dialog, type DialogProps }
