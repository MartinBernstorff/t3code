import type {
  ContextMenuItem,
  LinearIssueId,
  ThreadEngagement,
  ThreadPriority,
} from "@t3tools/contracts";
import type { SnoozePreset } from "@t3tools/client-runtime/state/thread-settled";

import { THREAD_ENGAGEMENT_OPTIONS } from "../threadEngagement";
import { NO_PRIORITY_LABEL, THREAD_PRIORITY_OPTIONS } from "../threadPriority";

export type ThreadActionMenuId =
  | "find"
  | "new-thread-on-branch"
  | "filter-by-project"
  | "focus"
  | "unfocus"
  | "turn-into-project"
  | "project-settings"
  | "pin"
  | "unpin"
  | "settle"
  | "unsettle"
  | "auto-settle"
  | "auto-settle:enabled"
  | "auto-settle:disabled"
  | "snooze"
  | `snooze:${string}`
  | "unsnooze"
  | "priority"
  | `priority:${ThreadPriority | "none"}`
  | "engagement"
  | `engagement:${ThreadEngagement}`
  | "waiting-on"
  | "waiting-off"
  | "linear-issue"
  | "tags"
  | `tag:${string}`
  | "tag-new"
  | "rename"
  | "regenerate-title"
  | "mark-unread"
  | "share-guest"
  | "continue-elsewhere"
  | "copy"
  | "copy-path"
  | "copy-branch"
  | "copy-thread"
  | "copy-thread-id"
  | "archive"
  | "delete";

export type DraftActionMenuId =
  | "copy"
  | "copy-path"
  | "copy-branch"
  | "project-settings"
  | "discard";

export function buildDraftActionMenuItems(options: {
  readonly hasPath: boolean;
  readonly hasBranch: boolean;
  readonly hasProject: boolean;
}): ReadonlyArray<ContextMenuItem<DraftActionMenuId>> {
  return [
    {
      id: "copy",
      label: "Copy",
      icon: "copy",
      disabled: !options.hasPath && !options.hasBranch,
      children: [
        ...(options.hasPath ? [{ id: "copy-path" as const, label: "Path", icon: "folder" }] : []),
        ...(options.hasBranch
          ? [{ id: "copy-branch" as const, label: "Branch", icon: "git-branch" }]
          : []),
      ],
    },
    ...(options.hasProject
      ? [{ id: "project-settings" as const, label: "Project settings", icon: "settings" }]
      : []),
    {
      id: "discard",
      label: "Discard draft",
      icon: "trash",
      destructive: true,
      separatorBefore: true,
    },
  ];
}

export interface ThreadActionMenuState {
  readonly canOperate: boolean;
  readonly canFind?: boolean;
  readonly branch: string | null;
  readonly projectFilter: {
    readonly label: string;
    readonly isActive: boolean;
  } | null;
  /** Sidebar focus mode; null where the menu cannot focus a thread. */
  readonly focus?: { readonly isActive: boolean } | null;
  readonly isPinned: boolean;
  readonly isSettled: boolean;
  readonly autoSettleEnabled: boolean;
  readonly isSnoozed: boolean;
  readonly canSnoozeNow: boolean;
  readonly priority: ThreadPriority | null;
  readonly engagement: ThreadEngagement;
  readonly waitingOnOthers: boolean;
  readonly linearIssue: LinearIssueId | null;
  readonly tags: ReadonlyArray<string>;
  /** Tags on any listed thread, offered as choices beside the thread's own. */
  readonly knownTags: ReadonlyArray<string>;
  readonly isRegeneratingTitle: boolean;
  /** Archive rejects attached providers, so disable it while running. */
  readonly isRunning: boolean;
  readonly supports: {
    readonly settlement: boolean;
    readonly autoSettleOptOut: boolean;
    readonly snooze: boolean;
    readonly pinning: boolean;
    readonly titleRegeneration: boolean;
    readonly priority: boolean;
    readonly engagement: boolean;
    readonly waiting: boolean;
    readonly linearIssue: boolean;
    readonly tags: boolean;
  };
  readonly snoozePresets: ReadonlyArray<SnoozePreset>;
  /** Guest links need their own grant, so the caller checks it instead of `canOperate`. */
  readonly canShareWithGuest?: boolean;
  /** The thread's machine offers links, this client may move threads, and no move is under way. */
  readonly canContinueElsewhere?: boolean;
  /** A No project thread with its own folder, on a server that can promote it. */
  readonly canTurnIntoProject?: boolean;
}

/** The priority a menu action sets, or undefined when the action is not a priority choice. */
export function priorityFromThreadAction(
  action: ThreadActionMenuId,
): ThreadPriority | null | undefined {
  if (action === "priority:none") return null;
  return THREAD_PRIORITY_OPTIONS.find((option) => action === `priority:${option.value}`)?.value;
}

/** The engagement a menu action sets, or undefined when the action is not an engagement choice. */
export function engagementFromThreadAction(
  action: ThreadActionMenuId,
): ThreadEngagement | undefined {
  return THREAD_ENGAGEMENT_OPTIONS.find((option) => action === `engagement:${option.value}`)?.value;
}

/** Tags on unarchived threads, which the tag submenu offers as choices. */
export function knownThreadTags(
  threads: ReadonlyArray<{
    readonly archivedAt: string | null;
    readonly source: { readonly tags?: ReadonlyArray<string> | undefined };
  }>,
): ReadonlyArray<string> {
  return [
    ...new Set(
      threads.flatMap((thread) => (thread.archivedAt === null ? (thread.source.tags ?? []) : [])),
    ),
  ];
}

/** The tags every given thread carries, so a selection shows a tag checked only when all have it. */
export function sharedThreadTags(
  tagSets: ReadonlyArray<ReadonlyArray<string>>,
): ReadonlyArray<string> {
  const [first = [], ...rest] = tagSets;
  return first.filter((tag) => rest.every((tags) => tags.includes(tag)));
}

export function buildThreadTagsMenuItem(input: {
  readonly tags: ReadonlyArray<string>;
  readonly knownTags: ReadonlyArray<string>;
}): ContextMenuItem<"tags" | `tag:${string}` | "tag-new"> {
  return {
    id: "tags",
    label: "Tags",
    icon: "tag",
    children: [
      ...[...new Set([...input.knownTags, ...input.tags])]
        .toSorted((left, right) => left.localeCompare(right))
        .map((tag) => ({
          id: `tag:${tag}` as const,
          label: tag,
          checked: input.tags.includes(tag),
        })),
      {
        id: "tag-new" as const,
        label: "New tag…",
        separatorBefore: input.knownTags.length + input.tags.length > 0,
      },
    ],
  };
}

/** The tag a menu action toggles, or undefined when the action is not a tag choice. */
export function tagToggleFromThreadAction(
  action: string,
  tags: ReadonlyArray<string>,
): { readonly tag: string; readonly tagged: boolean } | undefined {
  if (!action.startsWith("tag:")) return undefined;
  const tag = action.slice("tag:".length);
  return { tag, tagged: !tags.includes(tag) };
}

/** Local navigation, read markers, and copying remain available to read-only clients. */
export function threadActionRequiresOperate(action: ThreadActionMenuId): boolean {
  return ![
    "find",
    "new-thread-on-branch",
    "focus",
    "unfocus",
    "project-settings",
    "mark-unread",
    "share-guest",
    "copy",
    "copy-path",
    "copy-branch",
    "copy-thread",
    "copy-thread-id",
  ].includes(action);
}

export function buildThreadActionMenuItems(
  state: ThreadActionMenuState,
): ReadonlyArray<ContextMenuItem<ThreadActionMenuId>> {
  const items: ReadonlyArray<ContextMenuItem<ThreadActionMenuId>> = [
    ...(state.canFind
      ? [{ id: "find" as const, label: "Find in thread", icon: "text-search" }]
      : []),
    ...(state.branch
      ? [
          {
            id: "new-thread-on-branch" as const,
            label: `New thread on ${state.branch}`,
            icon: "message-square-plus",
          },
        ]
      : []),
    ...(state.supports.pinning
      ? [
          state.isPinned
            ? { id: "unpin" as const, label: "Unpin thread", icon: "pin-off" }
            : { id: "pin" as const, label: "Pin thread", icon: "pin" },
        ]
      : []),
    ...(state.supports.settlement
      ? [
          state.isSettled
            ? { id: "unsettle" as const, label: "Un-settle thread", icon: "circle-check" }
            : { id: "settle" as const, label: "Settle thread", icon: "circle-check" },
        ]
      : []),
    ...(state.supports.snooze
      ? [
          state.isSnoozed
            ? { id: "unsnooze" as const, label: "Wake thread", icon: "clock" }
            : {
                id: "snooze" as const,
                label: "Snooze",
                icon: "clock",
                disabled: !state.canSnoozeNow,
                children: [
                  ...state.snoozePresets.map((preset) => ({
                    id: `snooze:${preset.id}` as const,
                    label: `${preset.label} (${preset.whenLabel})`,
                  })),
                  {
                    id: "snooze:custom" as const,
                    label: "Custom…",
                    separatorBefore: state.snoozePresets.length > 0,
                  },
                ],
              },
        ]
      : []),
    ...(state.supports.priority
      ? [
          {
            id: "priority" as const,
            label: "Priority",
            icon: "chart-no-axes-column-increasing",
            children: [
              ...THREAD_PRIORITY_OPTIONS.map((option) => ({
                id: `priority:${option.value}` as const,
                label: option.label,
                checked: state.priority === option.value,
              })),
              {
                id: "priority:none" as const,
                label: NO_PRIORITY_LABEL,
                checked: state.priority === null,
                separatorBefore: true,
              },
            ],
          },
        ]
      : []),
    ...(state.supports.engagement
      ? [
          {
            id: "engagement" as const,
            label: "Engagement",
            icon: "inbox",
            children: THREAD_ENGAGEMENT_OPTIONS.map((option) => ({
              id: `engagement:${option.value}` as const,
              label: option.label,
              checked: state.engagement === option.value,
            })),
          },
        ]
      : []),
    ...(state.supports.waiting
      ? [
          state.waitingOnOthers
            ? { id: "waiting-off" as const, label: "Stop waiting on others", icon: "hourglass" }
            : { id: "waiting-on" as const, label: "Mark waiting on others", icon: "hourglass" },
        ]
      : []),
    ...(state.supports.linearIssue
      ? [
          {
            id: "linear-issue" as const,
            label: state.linearIssue ? `Linear issue ${state.linearIssue}…` : "Link Linear issue…",
            icon: "link",
          },
        ]
      : []),
    ...(state.supports.tags
      ? [buildThreadTagsMenuItem({ tags: state.tags, knownTags: state.knownTags })]
      : []),
    { id: "rename", label: "Rename thread", icon: "pencil", separatorBefore: true },
    ...(state.supports.titleRegeneration
      ? [
          {
            id: "regenerate-title" as const,
            label: state.isRegeneratingTitle ? "Regenerating…" : "Regenerate title",
            icon: "refresh-cw",
            disabled: state.isRegeneratingTitle,
          },
        ]
      : []),
    { id: "mark-unread", label: "Mark unread", icon: "mail-open" },
    ...(state.canShareWithGuest
      ? [{ id: "share-guest" as const, label: "Share with guest", icon: "user-plus" }]
      : []),
    ...(state.canContinueElsewhere
      ? [
          {
            id: "continue-elsewhere" as const,
            label: "Continue on another machine…",
            icon: "monitor-up",
            // A move waits for nothing: the server refuses one while a turn runs.
            disabled: state.isRunning,
          },
        ]
      : []),
    ...(state.projectFilter
      ? [
          {
            id: "filter-by-project" as const,
            label: state.projectFilter.isActive
              ? "Show all projects"
              : `Filter by ${state.projectFilter.label}`,
            icon: "folder-tree",
          },
        ]
      : []),
    ...(state.focus
      ? [
          state.focus.isActive
            ? { id: "unfocus" as const, label: "Exit focus", icon: "focus" }
            : { id: "focus" as const, label: "Focus on thread", icon: "focus" },
        ]
      : []),
    ...(state.canTurnIntoProject
      ? [
          {
            id: "turn-into-project" as const,
            label: "Turn into project",
            icon: "folder-plus",
            disabled: state.isRunning,
          },
        ]
      : []),
    ...(state.supports.autoSettleOptOut
      ? [
          {
            id: "auto-settle" as const,
            label: "Auto-settle behavior",
            icon: "timer",
            children: [
              {
                id: "auto-settle:enabled" as const,
                label: "Enabled",
                checked: state.autoSettleEnabled,
              },
              {
                id: "auto-settle:disabled" as const,
                label: "Disabled",
                checked: !state.autoSettleEnabled,
              },
            ],
          },
        ]
      : []),
    {
      id: "copy",
      label: "Copy",
      icon: "copy",
      separatorBefore: true,
      children: [
        { id: "copy-path", label: "Path", icon: "folder" },
        ...(state.branch
          ? [{ id: "copy-branch" as const, label: "Branch", icon: "git-branch" }]
          : []),
        { id: "copy-thread", label: "Thread", icon: "message-square" },
        { id: "copy-thread-id", label: "Thread ID", icon: "hash" },
      ],
    },
    { id: "project-settings", label: "Project settings", icon: "settings" },
    {
      id: "archive",
      label: "Archive thread",
      icon: "archive",
      disabled: state.isRunning,
      separatorBefore: true,
    },
    {
      id: "delete",
      label: "Delete",
      destructive: true,
      icon: "trash",
    },
  ];
  return state.canOperate
    ? items
    : items.map((item) =>
        threadActionRequiresOperate(item.id)
          ? {
              ...item,
              disabled: true,
              ...(item.children
                ? { children: item.children.map((child) => ({ ...child, disabled: true })) }
                : {}),
            }
          : item,
      );
}
