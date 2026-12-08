import { FocusIcon } from "lucide-react";

import { Button } from "../ui/button";

export function SidebarFocusBar(props: { onExit: () => void }) {
  return (
    <div className="flex min-w-0 items-center gap-2 px-2 pt-1 pb-1.5 text-muted-foreground text-xs">
      <FocusIcon className="size-3.5 shrink-0" />
      <span className="truncate font-medium">Focus mode</span>
      <Button size="xs" variant="ghost-muted" className="ml-auto" onClick={props.onExit}>
        Show all threads
      </Button>
    </div>
  );
}
