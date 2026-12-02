import { ClipboardTextIcon, TrashIcon } from "@phosphor-icons/react";

import { Button } from "@/renderer/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/renderer/components/ui/item";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/renderer/components/ui/tooltip";
import type { ClipboardHistory } from "@/types/clipboard";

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

function CopiedItem({
  clipboardHistory,
  onDelete,
  onPaste,
}: {
  clipboardHistory: ClipboardHistory;
  onDelete: (id: number) => Promise<void>;
  onPaste: (id: number) => Promise<void>;
}) {
  return (
    <Item variant="outline">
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
