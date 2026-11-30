import { useEffect, useState } from "react";

import { ClipboardAction, ClipboardHistory } from "@/types/clipboard";
import Layout from "@/renderer/components/layout";
import CopiedItem from "./copied-item";

function Home() {
  const [clipboardHistoryList, setClipboardHistoryList] = useState<
    ClipboardHistory[]
  >([]);

  const { clipboardAction, onUpdateClipboard } = window.electronAPI;

  useEffect(() => {
    loadClipboardHistory();
  }, []);

  onUpdateClipboard(() => {
    loadClipboardHistory();
  });

  async function loadClipboardHistory() {
    const clipboardHistoryList = await clipboardAction(
      ClipboardAction.GET_HISTORIES,
    );

    if (Array.isArray(clipboardHistoryList)) {
      setClipboardHistoryList(clipboardHistoryList);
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
      alert("Please open Accessibility in your settings!");
    }
  }

  return (
    <Layout>
      <ul className="list bg-base-100 rounded-box shadow-md">
        {clipboardHistoryList.map((clipboardHistory) => (
          <CopiedItem
            key={clipboardHistory.id}
            clipboardHistory={clipboardHistory}
            onDelete={onDelete}
            onPaste={onPaste}
          />
        ))}
      </ul>
    </Layout>
  );
}

export default Home;
