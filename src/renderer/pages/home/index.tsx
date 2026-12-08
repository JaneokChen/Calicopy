import { ClipboardTextIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import Layout from "@/renderer/components/layout";
import { Badge } from "@/renderer/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/renderer/components/ui/empty";
import { ItemGroup } from "@/renderer/components/ui/item";
import { ScrollArea } from "@/renderer/components/ui/scroll-area";
import { toast } from "@/renderer/components/ui/toast";
import { AiAction, type AiEvent, type AiTargetLang, type AiTaskKind } from "@/types/ai";
import { ClipboardAction } from "@/types/clipboard";
import type { ClipboardHistory } from "@/types/clipboard";
import AiResultDialog, { type AiTask } from "./ai-result-dialog";
import CopiedItem from "./copied-item";

function Home() {
  const [clipboardHistoryList, setClipboardHistoryList] = useState<ClipboardHistory[]>([]);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [aiTask, setAiTask] = useState<AiTask | null>(null);

  const { clipboardAction, onUpdateClipboard, aiAction, onAiEvent } = window.electronAPI;

  const aiBusy = aiTask?.status === "running";

  useEffect(() => {
    loadClipboardHistory();
    loadAiStatus();

    const offClipboard = onUpdateClipboard(loadClipboardHistory);
    const offAi = onAiEvent(handleAiEvent);

    return () => {
      offClipboard();
      offAi();
    };
  }, []);

  async function loadClipboardHistory() {
    const histories = await clipboardAction(ClipboardAction.GET_HISTORIES);

    if (Array.isArray(histories)) {
      setClipboardHistoryList(histories);
    }
  }

  async function loadAiStatus() {
    const status = await aiAction(AiAction.STATUS);

    if (status && "available" in status) {
      setAiAvailable(status.available);
    }
  }

  // The listener is registered before RUN is sent, so no event can be missed.
  // Events for tasks that are no longer current are ignored.
  function handleAiEvent(event: AiEvent) {
    setAiTask((prev) => {
      if (!prev || prev.runId !== event.runId || prev.status !== "running") {
        return prev;
      }

      if (event.type === "delta") {
        return { ...prev, output: prev.output + event.text };
      }

      if (event.type === "done") {
        return { ...prev, status: "done", truncated: event.truncated };
      }

      return { ...prev, status: "error", error: event.error };
    });
  }

  async function startAi(entry: ClipboardHistory, kind: AiTaskKind, targetLang?: AiTargetLang) {
    if (aiBusy) {
      return;
    }

    const runId = crypto.randomUUID();

    setAiTask({
      runId,
      kind,
      targetLang,
      status: "running",
      output: "",
      truncated: false,
    });

    const response = await aiAction(AiAction.RUN, {
      runId,
      kind,
      text: entry.content,
      targetLang,
    });

    if (response && "ok" in response && !response.ok) {
      const error = response.error;

      setAiTask((prev) =>
        prev?.runId === runId ? { ...prev, status: "error", error } : prev,
      );
    }
  }

  function stopAi() {
    if (!aiTask || aiTask.status !== "running") {
      return;
    }

    aiAction(AiAction.CANCEL, aiTask.runId);
    setAiTask({ ...aiTask, status: "stopped" });
  }

  function closeAi() {
    if (aiTask?.status === "running") {
      aiAction(AiAction.CANCEL, aiTask.runId);
    }

    setAiTask(null);
  }

  async function copyAiOutput(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.add({ type: "success", title: "Copied to clipboard" });
      setAiTask(null);
    } catch {
      toast.add({ type: "error", title: "Unable to copy" });
    }
  }

  async function onDelete(id: number) {
    const result = await clipboardAction(ClipboardAction.DELETE_HISTORY, id);

    if (result) {
      loadClipboardHistory();
    }
  }

  async function onPaste(id: number) {
    const success = await clipboardAction(ClipboardAction.PASTE_HISTORY, id);

    if (success === false) {
      toast.add({
        type: "error",
        title: "Unable to paste",
        description:
          "Open System Settings → Privacy & Security → Accessibility, allow easyPaste, then try again.",
      });
    }
  }

  return (
    <Layout>
      <main className="flex min-h-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 px-4 py-3">
          <h1 className="font-heading text-sm font-medium">Clipboard history</h1>
          <Badge variant="secondary">{clipboardHistoryList.length}</Badge>
        </header>

        {clipboardHistoryList.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ClipboardTextIcon />
                </EmptyMedia>
                <EmptyTitle>No clipboard history yet</EmptyTitle>
                <EmptyDescription>
                  Copy text anywhere and it will appear here automatically.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        ) : (
          <ScrollArea className="min-h-0 flex-1">
            <ItemGroup className="gap-2 p-4 pt-0">
              {clipboardHistoryList.map((clipboardHistory) => (
                <CopiedItem
                  key={clipboardHistory.id}
                  clipboardHistory={clipboardHistory}
                  aiAvailable={aiAvailable}
                  aiBusy={aiBusy}
                  onAi={(kind, targetLang) => startAi(clipboardHistory, kind, targetLang)}
                  onDelete={onDelete}
                  onPaste={onPaste}
                />
              ))}
            </ItemGroup>
          </ScrollArea>
        )}
      </main>

      <AiResultDialog
        task={aiTask}
        onStop={stopAi}
        onCopy={copyAiOutput}
        onClose={closeAi}
      />
    </Layout>
  );
}

export default Home;
