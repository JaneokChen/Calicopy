import { CopyIcon, StopIcon } from "@phosphor-icons/react";

import { Button } from "@/renderer/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/renderer/components/ui/dialog";
import type { AiTargetLang, AiTaskKind } from "@/types/ai";

export type AiTaskStatus = "running" | "done" | "stopped" | "error";

export type AiTask = {
  runId: string;
  kind: AiTaskKind;
  targetLang?: AiTargetLang;
  status: AiTaskStatus;
  output: string;
  truncated: boolean;
  error?: string;
};

const TASK_TITLES: Record<AiTaskKind, string> = {
  translate: "Translation",
  polish: "Polished text",
  summarize: "Summary",
};

function AiResultDialog({
  task,
  onStop,
  onCopy,
  onClose,
}: {
  task: AiTask | null;
  onStop: () => void;
  onCopy: (text: string) => void;
  onClose: () => void;
}) {
  const running = task?.status === "running";

  return (
    <Dialog
      open={task !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? TASK_TITLES[task.kind] : ""}</DialogTitle>
          <DialogDescription>
            {running
              ? "Generating…"
              : task?.status === "stopped"
                ? "Stopped. Partial result shown."
                : task?.status === "error"
                  ? "Something went wrong."
                  : "Review the result, then copy it to the clipboard."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[50vh] min-h-24 overflow-y-auto whitespace-pre-wrap rounded-md border bg-muted/40 p-3 text-sm leading-relaxed">
          {task?.status === "error" ? (
            <span className="text-destructive">{task.error}</span>
          ) : (
            task?.output || (running ? <span className="text-muted-foreground">…</span> : null)
          )}
        </div>

        {task?.truncated && (
          <p className="text-xs text-muted-foreground">
            The entry was longer than 500 characters, so only the first 500 were sent.
          </p>
        )}

        <DialogFooter>
          {running && (
            <Button variant="outline" onClick={onStop}>
              <StopIcon data-icon="inline-start" />
              Stop
            </Button>
          )}

          {!running && task?.output && (
            <Button onClick={() => onCopy(task.output)}>
              <CopyIcon data-icon="inline-start" />
              Copy
            </Button>
          )}

          {!running && (
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AiResultDialog;
