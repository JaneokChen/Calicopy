import { useEffect, useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/renderer/components/ui/card";
import { Badge } from "@/renderer/components/ui/badge";
import { AiAction, type AiStatus } from "@/types/ai";

function Ai() {
  const { aiAction } = window.electronAPI;
  const [status, setStatus] = useState<AiStatus | null>(null);

  useEffect(() => {
    aiAction(AiAction.STATUS).then((result) => {
      if (result && "available" in result) {
        setStatus(result);
      }
    });
  }, []);

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>AI assistant</CardTitle>
          <CardDescription>
            Translate, polish, or summarize a clipboard entry from its hover menu.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Status</span>
            {status === null ? (
              <Badge variant="secondary">Checking…</Badge>
            ) : status.available ? (
              <Badge variant="secondary">Available</Badge>
            ) : (
              <Badge variant="outline">Unavailable in this build</Badge>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Model</span>
            <span className="font-mono text-xs">{status?.model ?? "—"}</span>
          </div>

          <p className="rounded-md border bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
            When you use an AI action, the selected entry&apos;s content is sent to the model
            provider. Calicopy provides a free usage quota for these features. Nothing is sent
            unless you click an AI button.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default Ai;
