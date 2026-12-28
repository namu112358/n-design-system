import { Button } from "@n-design-system/ui";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";

import { EmptyState } from "@/components/empty-state";
import "./index.css";

function App() {
  const [count, setCount] = useState(0);
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Button
        variant="outline"
        className="self-end"
        onClick={() => document.documentElement.classList.toggle("dark")}
      >
        テーマを切り替える
      </Button>
      <EmptyState
        title="プロジェクトがありません"
        description={`作成した数: ${count}`}
        actionLabel="プロジェクトを作成"
        onAction={() => setCount((value) => value + 1)}
      />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
