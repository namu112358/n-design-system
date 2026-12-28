import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "../lib/utils.js"

/** ブラウザ標準の選択欄。中には option と optgroup を置く */
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <div
      data-slot="native-select-wrapper"
      className={cn(
        "relative w-fit has-[select:disabled]:opacity-50",
        className
      )}
    >
      {/* Field の中に置いたとき、Input と同じようにラベルや説明と結び付ける */}
      <FieldPrimitive.Control
        render={<select />}
        data-slot="native-select"
        className="h-8 w-full min-w-0 appearance-none rounded-lg border border-input bg-transparent py-1 pr-8 pl-2.5 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_:is(option,optgroup)]:bg-[Canvas] [&_:is(option,optgroup)]:text-[CanvasText]"
        {...(props as FieldPrimitive.Control.Props)}
      />
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}

export { NativeSelect }
