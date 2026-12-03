import type { KeybindingCommand, ThreadEngagement } from "@t3tools/contracts";

/** Menu order. */
export const THREAD_ENGAGEMENT_OPTIONS: ReadonlyArray<{
  readonly value: ThreadEngagement;
  readonly label: string;
  readonly shortcutCommand: KeybindingCommand;
}> = [
  { value: "engaged", label: "Engaged", shortcutCommand: "thread.engagement.engaged" },
  { value: "inbox", label: "Inbox", shortcutCommand: "thread.engagement.inbox" },
  { value: "queued", label: "Queued", shortcutCommand: "thread.engagement.queued" },
];
