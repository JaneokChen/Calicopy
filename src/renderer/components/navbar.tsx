import { ClipboardTextIcon, FrameCornersIcon, MinusIcon, XSquareIcon } from "@phosphor-icons/react";

import { Button } from "@/renderer/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/renderer/components/ui/tooltip";
import { WindowAction } from "@/types/window-action";

const windowControls = [
  { action: WindowAction.MINIMIZE, label: "Minimize", icon: MinusIcon },
  {
    action: WindowAction.MAXIMIZE,
    label: "Maximize",
    icon: FrameCornersIcon,
  },
  { action: WindowAction.CLOSE, label: "Close", icon: XSquareIcon },
] as const;

function Navbar() {
  const windowAction = window.electronAPI.windowAction;

  return (
    <nav className="flex h-11 shrink-0 items-center justify-between border-b bg-background px-3">
      <div className="flex items-center gap-2">
        <ClipboardTextIcon className="text-muted-foreground" />
        <span className="font-heading text-sm font-semibold tracking-tight">easyPaste</span>
      </div>

      <div className="flex items-center gap-1">
        {windowControls.map(({ action, label, icon: Icon }) => (
          <Tooltip key={action}>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={label}
                  className={
                    action === WindowAction.CLOSE
                      ? "hover:bg-destructive/10 hover:text-destructive"
                      : undefined
                  }
                  onClick={() => windowAction(action)}
                />
              }
            >
              <Icon />
            </TooltipTrigger>
            <TooltipContent side="bottom">{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </nav>
  );
}

export default Navbar;
