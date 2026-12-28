"use client";

import {
  Badge,
  Button,
  ConfirmDialog,
  Notice,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@n-design-system/ui";
import { PlusIcon } from "lucide-react";
import { useRef, useState, type ComponentProps } from "react";

import { ListPage } from "./list-page";

// ここから下はダミーのデータと動作。読み込みと追加、削除は、アプリのものに置き換える

type Project = { id: string; name: string; owner: string; state: "active" | "paused" | "done"; updatedOn: string };

const initialProjects: Project[] = [
  { id: "1", name: "春のキャンペーン", owner: "山田 花子", state: "active", updatedOn: "2026/12/24" },
  { id: "2", name: "採用サイトの更新", owner: "佐藤 健", state: "paused", updatedOn: "2026/12/18" },
  { id: "3", name: "会社案内の改訂", owner: "鈴木 葵", state: "done", updatedOn: "2026/11/30" },
];

const states = {
  active: { label: "進行中", variant: "default" },
  paused: { label: "保留", variant: "outline" },
  done: { label: "完了", variant: "secondary" },
} as const;

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

type ListPageExampleProps = {
  projects?: Project[];
  defaultStatus?: ComponentProps<typeof ListPage>["status"];
  onDelete?: (id: string) => Promise<unknown>;
};

export function ListPageExample({
  projects: initial = initialProjects,
  defaultStatus = "ready",
  onDelete = wait,
}: ListPageExampleProps) {
  const [projects, setProjects] = useState(initial);
  const [status, setStatus] = useState(defaultStatus);
  const [notice, setNotice] = useState<ComponentProps<typeof ListPage>["notice"]>(null);

  const addRef = useRef<HTMLButtonElement>(null);

  // 閉じる動きの間も名前を出しておくので、開閉と対象を分けて持つ
  const [target, setTarget] = useState<Project | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);

  async function reload() {
    setStatus("loading");
    await wait();
    setStatus("ready");
  }

  function add() {
    const project: Project = {
      id: crypto.randomUUID(),
      name: "新しいプロジェクト",
      owner: "山田 花子",
      state: "active",
      updatedOn: "2026/12/28",
    };
    setProjects((current) => [project, ...current]);
    setNotice({ tone: "success", text: `「${project.name}」を追加しました。` });
  }

  function askDelete(project: Project) {
    setTarget(project);
    setDeleteFailed(false);
    setNotice(null);
    setIsConfirming(true);
  }

  async function deleteTarget() {
    if (!target) return;
    setIsDeleting(true);
    setDeleteFailed(false);
    try {
      await onDelete(target.id);
      setProjects((current) => current.filter(({ id }) => id !== target.id));
      setNotice({ tone: "success", text: `「${target.name}」を削除しました。` });
      setIsConfirming(false);
    } catch {
      setDeleteFailed(true);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <ListPage
        title="プロジェクト"
        action={
          <Button ref={addRef} onClick={add}>
            <PlusIcon />
            プロジェクトを追加
          </Button>
        }
        notice={notice}
        status={status}
        onRetry={reload}
        isEmpty={projects.length === 0}
        emptyText="プロジェクトはまだありません。"
      >
        <Table>
          <TableCaption className="sr-only">プロジェクトの一覧</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>名前</TableHead>
              <TableHead>担当</TableHead>
              <TableHead>状態</TableHead>
              <TableHead>更新日</TableHead>
              <TableHead>
                <span className="sr-only">操作</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell className="min-w-40 font-medium wrap-anywhere whitespace-normal">{project.name}</TableCell>
                <TableCell>{project.owner}</TableCell>
                <TableCell>
                  <Badge variant={states[project.state].variant}>{states[project.state].label}</Badge>
                </TableCell>
                <TableCell className="tabular-nums">{project.updatedOn}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`「${project.name}」を削除`}
                    onClick={() => askDelete(project)}
                  >
                    削除
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListPage>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`「${target?.name}」を削除しますか?`}
        description="中のファイルもすべて消えます。この操作は取り消せません。"
        confirmLabel={isDeleting ? "削除しています…" : "削除する"}
        destructive
        pending={isDeleting}
        onConfirm={deleteTarget}
        // 削除した行のボタンには戻れないので、「追加」に移す
        finalFocus={() => projects.some(({ id }) => id === target?.id) || addRef.current}
      >
        {deleteFailed && <Notice tone="error">削除できませんでした。もう一度お試しください。</Notice>}
      </ConfirmDialog>
    </>
  );
}
