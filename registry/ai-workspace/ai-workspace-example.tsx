"use client";

import { ChartColumnIcon, LayoutDashboardIcon, SettingsIcon, UsersIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";

import { AiWorkspace } from "./ai-workspace";
import type { AiChatMessage } from "./ai-workspace-chat";

// ここから下はダミーのデータと動作。AI との通信、履歴の保存、画面の切り替えは、アプリのものに置き換える

type Chat = { id: string; title: string; group: string; messages: AiChatMessage[] };

const menu = [
  { id: "dashboard", label: "ダッシュボード", icon: LayoutDashboardIcon },
  { id: "customers", label: "顧客", icon: UsersIcon },
  { id: "reports", label: "レポート", icon: ChartColumnIcon },
  { id: "settings", label: "設定", icon: SettingsIcon },
];

const conversation = (question: string, answer: string, choices?: string[]): AiChatMessage[] => [
  { id: "1", role: "user", text: question },
  { id: "2", role: "assistant", text: answer, choices },
];

const initialChats: Chat[] = [
  {
    id: "sales",
    title: "今月の売上の要約",
    group: "今日",
    messages: conversation(
      "今月の売上を要約して",
      "今月の売上は 482 万円で、先月より 12% 増えました。\n\n伸びの多くは、既存の顧客のプラン変更によるものです。新規の契約は先月とほぼ同じでした。",
      ["顧客ごとの内訳を見る", "先月と比べる"],
    ),
  },
  {
    id: "churn",
    title: "解約した顧客に共通する特徴",
    group: "今日",
    messages: conversation("解約した顧客に共通点はある?", "導入から 30 日以内の利用が少ない顧客に、解約が集中しています。"),
  },
  {
    id: "mail",
    title: "契約更新の案内メール",
    group: "過去 7 日間",
    messages: conversation("契約更新の案内メールを考えて", "件名は「ご契約更新のご案内」でいかがでしょうか。"),
  },
  {
    id: "meeting",
    title: "定例会議の議題を整理",
    group: "過去 7 日間",
    messages: conversation("定例会議の議題を整理して", "売上の確認、解約への対策、来月の予定の 3 つにまとめました。"),
  },
];

const stats = [
  { label: "売上", value: "482 万円", note: "先月比 +12%" },
  { label: "契約中の顧客", value: "128 社", note: "先月比 +4 社" },
  { label: "解約率", value: "1.8%", note: "先月比 -0.3 ポイント" },
];

const deals = [
  { name: "青葉商事", plan: "ビジネス", amount: "¥120,000" },
  { name: "みなと製作所", plan: "スタンダード", amount: "¥48,000" },
  { name: "ひかり不動産", plan: "ビジネス", amount: "¥120,000" },
];

const newChat = (): Chat => ({ id: crypto.randomUUID(), title: "新しいチャット", group: "今日", messages: [] });

type AiWorkspaceExampleProps = Pick<
  ComponentProps<typeof AiWorkspace>,
  "defaultChatSide" | "defaultChatOpen" | "onChatOpenChange" | "unavailableReason"
>;

export function AiWorkspaceExample(props: AiWorkspaceExampleProps) {
  const [activeMenuId, setActiveMenuId] = useState("dashboard");
  const [chats, setChats] = useState(initialChats);
  const [activeChatId, setActiveChatId] = useState("sales");
  const [respondingIds, setRespondingIds] = useState<string[]>([]);

  const activeChat = chats.find((chat) => chat.id === activeChatId)!;
  const title = menu.find((item) => item.id === activeMenuId)!.label;
  // まだ何も送っていないチャットは履歴に出さない
  const listed = chats.filter((chat) => chat.messages.length > 0);
  const history = [...new Set(listed.map((chat) => chat.group))].map((label) => ({
    label,
    chats: listed.filter((chat) => chat.group === label),
  }));

  function append(chatId: string, role: AiChatMessage["role"], text: string) {
    setChats((current) =>
      current.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              title: chat.messages.length === 0 ? text : chat.title,
              messages: [...chat.messages, { id: crypto.randomUUID(), role, text }],
            }
          : chat,
      ),
    );
  }

  function send(text: string) {
    append(activeChatId, "user", text);
    setRespondingIds((ids) => [...ids, activeChatId]);
    setTimeout(() => {
      append(activeChatId, "assistant", "これはダミーの返答です。ここに AI の返答を表示します。");
      setRespondingIds((ids) => ids.filter((id) => id !== activeChatId));
    }, 800);
  }

  function startNewChat() {
    const chat = newChat();
    setChats((current) => [chat, ...current.filter((item) => item.messages.length > 0)]);
    setActiveChatId(chat.id);
  }

  return (
    <AiWorkspace
      title={title}
      menu={menu}
      activeMenuId={activeMenuId}
      onMenuSelect={setActiveMenuId}
      history={history}
      activeChatId={activeChatId}
      onChatSelect={setActiveChatId}
      onNewChat={startNewChat}
      userName="山田 花子"
      onOpenAccount={() => setActiveMenuId("settings")}
      onSignOut={() => {}}
      chatTitle={activeChat.title}
      messages={activeChat.messages}
      isResponding={respondingIds.includes(activeChatId)}
      onSend={send}
      inputNote="AI の回答は、誤っていることがあります。"
      {...props}
    >
      {activeMenuId === "dashboard" ? (
        <Dashboard />
      ) : (
        <p className="text-muted-foreground p-6 text-sm">ここに「{title}」の画面を表示します。</p>
      )}
    </AiWorkspace>
  );
}

function Dashboard() {
  return (
    <div className="@container flex flex-col gap-6 p-6">
      <dl className="grid gap-4 @lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border p-4">
            <dt className="text-muted-foreground text-sm">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{stat.value}</dd>
            <dd className="text-muted-foreground mt-1 text-xs">{stat.note}</dd>
          </div>
        ))}
      </dl>
      <table className="w-full text-left text-sm">
        <caption className="mb-2 text-left font-medium">最近の契約</caption>
        <thead className="text-muted-foreground border-b">
          <tr>
            <th className="py-2 font-medium">顧客</th>
            <th className="py-2 font-medium">プラン</th>
            <th className="py-2 text-right font-medium">月額</th>
          </tr>
        </thead>
        <tbody>
          {deals.map((deal) => (
            <tr key={deal.name} className="border-b">
              <td className="py-3">{deal.name}</td>
              <td className="py-3">{deal.plan}</td>
              <td className="py-3 text-right tabular-nums">{deal.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
