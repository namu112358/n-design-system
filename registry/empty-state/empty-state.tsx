"use client";

import { Button } from "@n-design-system/ui";

type EmptyStateProps = {
  title: string;
  description: string;
} & (
  | { actionLabel: string; onAction: () => void }
  // 追加できない人に見せるときは、ボタンを省く
  | { actionLabel?: never; onAction?: never }
);

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-12 text-center">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      {actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}
    </section>
  );
}
