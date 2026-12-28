import * as React from "react"
import { CircleAlertIcon, CircleCheckIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "../lib/utils.js"

const icons = {
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
  error: CircleAlertIcon,
}

/**
 * 保存や削除など、操作の結果の知らせ。success は手を止めずに、warning と error はすぐに読み上げる。
 * 読み上げられるように、知らせがないときも置いたままにして中身だけを空にする。
 */
function Notice({
  tone = "success",
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "role"> & {
  tone?: "success" | "warning" | "error"
}) {
  const Icon = icons[tone]
  return (
    <div
      data-slot="notice"
      data-tone={tone}
      role={tone === "success" ? "status" : "alert"}
      className={cn(
        "flex items-start gap-1.5 text-sm data-[tone=error]:text-destructive",
        className
      )}
      {...props}
    >
      {children && (
        <>
          <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <div className="min-w-0 wrap-anywhere">{children}</div>
        </>
      )}
    </div>
  )
}

export { Notice }
