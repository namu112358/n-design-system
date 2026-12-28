"use client";

import { Button, buttonVariants } from "@n-design-system/ui";
import {
  BellIcon,
  BookOpenIcon,
  CalendarIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  StoreIcon,
  UserIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

import { NextSteps, type NextStep } from "./next-steps";

// ここから下はダミーのデータと動作。済みかどうかは、アプリのデータから決める

type Item = Omit<NextStep, "isDone" | "actions" | "image"> & {
  actionLabel: string;
  helpHref?: string;
  icons?: [LucideIcon, LucideIcon, LucideIcon];
};

const setupItems: Item[] = [
  {
    id: "shop",
    title: "お店の情報を入れる",
    description: "店名、住所、電話番号を入れます。予約のページと、お客様に届くメールに表示されます。",
    actionLabel: "お店の情報を開く",
    helpHref: "#help-shop",
    icons: [MapPinIcon, StoreIcon, ClockIcon],
  },
  {
    id: "menu",
    title: "メニューを登録する",
    description: "メニューごとに、料金とかかる時間を決めます。1 つ登録すると、予約の枠が自動でできます。",
    actionLabel: "メニューを登録",
    helpHref: "#help-menu",
    icons: [ClockIcon, BookOpenIcon, CalendarIcon],
  },
  {
    id: "hours",
    title: "予約を受ける日時を決める",
    description: "営業時間と定休日を決めると、空いている時間だけがお客様に表示されます。",
    actionLabel: "日時を決める",
    helpHref: "#help-hours",
    icons: [BellIcon, CalendarIcon, ClockIcon],
  },
  {
    id: "staff",
    title: "スタッフを招待する",
    description: "スタッフも予約を確かめられるようになります。後からでも招待できます。",
    isOptional: true,
    actionLabel: "スタッフを招待",
    icons: [MailIcon, UsersIcon, UserIcon],
  },
  {
    id: "publish",
    title: "予約のページを公開する",
    description: "ページの見た目を確かめてから公開します。公開した後も、いつでも止められます。",
    actionLabel: "公開の前に確かめる",
    helpHref: "#help-publish",
    icons: [MapPinIcon, BookOpenIcon, MailIcon],
  },
];

const taskItems: Item[] = [
  {
    id: "requests",
    title: "予約の申込 3 件に返事をする",
    description: "返事をするまで、予約は決まりません。いちばん古い申込は、昨日の 18 時に届きました。",
    note: "今日まで",
    actionLabel: "申込を見る",
  },
  {
    id: "holidays",
    title: "来月の休みを決める",
    description: "決めておくと、休みの日に予約が入りません。",
    note: "1 月 25 日まで",
    actionLabel: "休みを決める",
  },
  {
    id: "photos",
    title: "写真のないメニューに写真を足す",
    description: "2 つのメニューに、まだ写真がありません。",
    isOptional: true,
    actionLabel: "メニューを開く",
  },
];

function SampleImage({ icons: [Left, Center, Right] }: { icons: NonNullable<Item["icons"]> }) {
  return (
    <div className="flex items-center gap-3 px-4">
      <span className="bg-background text-muted-foreground flex size-10 items-center justify-center rounded-lg border">
        <Left className="size-4" />
      </span>
      <span className="bg-primary/10 text-primary flex size-20 items-center justify-center rounded-2xl">
        <Center className="size-8" />
      </span>
      <span className="bg-background text-muted-foreground flex size-10 items-center justify-center rounded-lg border">
        <Right className="size-4" />
      </span>
    </div>
  );
}

function useSteps(items: Item[], initialDoneIds: string[], canEdit: boolean): NextStep[] {
  const [doneIds, setDoneIds] = useState(initialDoneIds);
  return items.map(({ actionLabel, helpHref, icons, ...item }) => {
    const isDone = doneIds.includes(item.id);
    return {
      ...item,
      isDone,
      image: icons && <SampleImage icons={icons} />,
      actions: canEdit && (
        <>
          {/* 本物では、下の「詳しい説明」と同じ書き方で、画面を開くリンクにする。手本では、押すと済みになる */}
          <Button
            variant={isDone ? "outline" : "default"}
            onClick={() => setDoneIds((current) => [...new Set([...current, item.id])])}
          >
            {actionLabel}
          </Button>
          {helpHref && (
            <a href={helpHref} data-slot="button" className={buttonVariants({ variant: "ghost" })}>
              <BookOpenIcon data-icon="inline-start" aria-hidden />
              詳しい説明
            </a>
          )}
        </>
      ),
    };
  });
}

type ExampleProps = {
  doneIds?: string[];
  canEdit?: boolean;
  status?: "loading" | "error" | "ready";
  onRetry?: () => void;
};

/** 使い始めの準備。すべて済んだら閉じて、次から出さない */
export function SetupStepsExample({ doneIds = ["shop"], canEdit = true, ...props }: ExampleProps) {
  const [isClosed, setIsClosed] = useState(false);
  const steps = useSteps(setupItems, doneIds, canEdit);
  if (isClosed) return null;
  return (
    <NextSteps
      title="はじめの準備"
      description="上から順に進めると、ネットで予約を受けられるようになります。"
      showProgress
      steps={steps}
      done={{
        title: "準備ができました",
        description: "予約が入ると、ホームとメールでお知らせします。",
        actions: (
          <Button variant="outline" onClick={() => setIsClosed(true)}>
            この案内を閉じる
          </Button>
        ),
      }}
      {...props}
    />
  );
}

/** 使っている間、そのときにやることを出し続ける */
export function TaskStepsExample({ doneIds = [], canEdit = true, ...props }: ExampleProps) {
  const steps = useSteps(taskItems, doneIds, canEdit);
  return (
    <NextSteps
      title="次にやること"
      steps={steps}
      done={{ title: "いまやることはありません", description: "新しい申込が届くと、ここに出ます。" }}
      {...props}
    />
  );
}
