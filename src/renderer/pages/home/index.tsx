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
import { ClipboardAction } from "@/types/clipboard";
import type { ClipboardHistory } from "@/types/clipboard";
import CopiedItem from "./copied-item";

function Home() {
  const [clipboardHistoryList, setClipboardHistoryList] = useState<ClipboardHistory[]>([]);

  const { clipboardAction, onUpdateClipboard } = window.electronAPI;

  useEffect(() => {
    loadClipboardHistory();
    return onUpdateClipboard(loadClipboardHistory);
  }, []);

  async function loadClipboardHistory() {
    const histories = await clipboardAction(ClipboardAction.GET_HISTORIES);

    if (Array.isArray(histories)) {
      setClipboardHistoryList(histories);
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
                  onDelete={onDelete}
                  onPaste={onPaste}
                />
              ))}
            </ItemGroup>
          </ScrollArea>
        )}
      </main>
    </Layout>
  );
}

export default Home;
