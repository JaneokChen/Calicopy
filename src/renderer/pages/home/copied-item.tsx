import { ClipboardTextIcon, TrashIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { Button } from "@/renderer/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/renderer/components/ui/item";
import { Popover, PopoverContent, PopoverTrigger } from "@/renderer/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/renderer/components/ui/tooltip";
import type { AiTargetLang, AiTaskKind } from "@/types/ai";
import { AI_TARGET_LANGS } from "@/types/ai";
import type { ClipboardHistory } from "@/types/clipboard";

const TARGET_LANG_LABELS: Record<AiTargetLang, string> = {
  auto: "Chinese ↔ English",
  "zh-CN": "Chinese",
  en: "English",
  ja: "Japanese",
  ko: "Korean",
};

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (date.toDateString() === new Date().toDateString()) {
    return time;
  }

  return `${date.toLocaleDateString([], { month: "short", day: "numeric" })} · ${time}`;
}

function TranslateButton({
  disabled,
  title,
  onTranslate,
}: {
  disabled: boolean;
  title?: string;
  onTranslate: (targetLang: AiTargetLang) => void;
}) {
  const [open, setOpen] = useState(false);
  const [targetLang, setTargetLang] = useState<AiTargetLang>("auto");

  function start() {
    setOpen(false);
    onTranslate(targetLang);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            aria-label="Translate"
            title={title}
            disabled={disabled}
          />
        }
      >
        Translate
      </PopoverTrigger>

      <PopoverContent className="w-64" align="end">
        <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
          Target language
          <select
            className="h-8 rounded-md border bg-background px-2 text-sm text-foreground"
            value={targetLang}
            onChange={(event) => setTargetLang(event.target.value as AiTargetLang)}
          >
            {AI_TARGET_LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {TARGET_LANG_LABELS[lang]}
              </option>
            ))}
          </select>
        </label>
        <Button size="sm" onClick={start}>
          Start
        </Button>
      </PopoverContent>
    </Popover>
  );
}

function CopiedItem({
  clipboardHistory,
  aiAvailable,
  aiBusy,
  onAi,
  onDelete,
  onPaste,
}: {
  clipboardHistory: ClipboardHistory;
  aiAvailable: boolean;
  aiBusy: boolean;
  onAi: (kind: AiTaskKind, targetLang?: AiTargetLang) => void;
  onDelete: (id: number) => Promise<void>;
  onPaste: (id: number) => Promise<void>;
}) {
  const aiDisabled = !aiAvailable || aiBusy;
  const aiHint = !aiAvailable
    ? "AI is not available in this build"
    : aiBusy
      ? "Another AI task is running"
      : null;


  return (
    <Item variant="outline" className="group">
      <ItemMedia variant="icon">
        <ClipboardTextIcon />
      </ItemMedia>

      <ItemContent className="min-w-0">
        <ItemTitle className="max-w-full">
          <span className="block truncate">{clipboardHistory.content.trim() || "Empty entry"}</span>
        </ItemTitle>
        <ItemDescription>{formatTime(clipboardHistory.created_at)}</ItemDescription>
      </ItemContent>

      <ItemActions>
        <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <TranslateButton
            disabled={aiDisabled}
            title={aiHint ?? undefined}
            onTranslate={(lang) => onAi("translate", lang)}
          />

          <Button
            variant="ghost"
            size="sm"
            aria-label="Polish"
            title={aiHint ?? undefined}
            disabled={aiDisabled}
            onClick={() => onAi("polish")}
          >
            Polish
          </Button>

          <Button
            variant="ghost"
            size="sm"
            aria-label="Summarize"
            title={aiHint ?? undefined}
            disabled={aiDisabled}
            onClick={() => onAi("summarize")}
          >
            Summarize
          </Button>
        </div>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Paste"
                onClick={() => onPaste(clipboardHistory.id)}
              />
            }
          >
            <ClipboardTextIcon />
          </TooltipTrigger>
          <TooltipContent>Paste</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Delete"
                className="hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onDelete(clipboardHistory.id)}
              />
            }
          >
            <TrashIcon />
          </TooltipTrigger>
          <TooltipContent>Delete</TooltipContent>
        </Tooltip>
      </ItemActions>
    </Item>
  );
}

export default CopiedItem;
