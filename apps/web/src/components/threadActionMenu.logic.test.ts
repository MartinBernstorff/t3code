import { describe, expect, it } from "vite-plus/test";

import {
  buildThreadActionMenuItems,
  sharedThreadTags,
  tagToggleFromThreadAction,
  type ThreadActionMenuState,
} from "./threadActionMenu.logic";

const baseState: ThreadActionMenuState = {
  canOperate: true,
  branch: null,
  projectFilter: null,
  isPinned: false,
  isSettled: false,
  autoSettleEnabled: true,
  isSnoozed: false,
  canSnoozeNow: true,
  priority: null,
  engagement: "inbox",
  waitingOnOthers: false,
  linearIssue: null,
  tags: [],
  knownTags: [],
  isRegeneratingTitle: false,
  isRunning: false,
  supports: {
    settlement: true,
    autoSettleOptOut: true,
    snooze: true,
    pinning: true,
    titleRegeneration: true,
    priority: true,
    engagement: true,
    waiting: true,
    linearIssue: true,
    tags: true,
  },
  snoozePresets: [
    { id: "hour", label: "In 1 hour", whenLabel: "3:00 PM", snoozedUntil: "2026-08-07T15:00:00Z" },
  ],
};

describe("buildThreadActionMenuItems", () => {
  it.each([false, true])(
    "disables both lifecycle directions without permission (reversed: %s)",
    (reversed) => {
      const items = buildThreadActionMenuItems({
        ...baseState,
        canOperate: false,
        focus: { isActive: reversed },
        isPinned: reversed,
        isSettled: reversed,
        isSnoozed: reversed,
        waitingOnOthers: reversed,
      });
      const expected = reversed
        ? [
            "unpin",
            "unsettle",
            "unsnooze",
            "priority",
            "engagement",
            "waiting-off",
            "linear-issue",
            "tags",
            "rename",
            "regenerate-title",
            "auto-settle",
            "archive",
            "delete",
          ]
        : [
            "pin",
            "settle",
            "snooze",
            "priority",
            "engagement",
            "waiting-on",
            "linear-issue",
            "tags",
            "rename",
            "regenerate-title",
            "auto-settle",
            "archive",
            "delete",
          ];
      expect(items.filter((item) => item.disabled).map((item) => item.id)).toEqual(expected);
      expect(
        items.find((item) => item.id === "snooze")?.children?.every((child) => child.disabled) ??
          true,
      ).toBe(true);
    },
  );

  it("omits triage fields the server cannot decode", () => {
    const ids = buildThreadActionMenuItems({
      ...baseState,
      supports: {
        ...baseState.supports,
        priority: false,
        engagement: false,
        waiting: false,
        linearIssue: false,
        tags: false,
      },
    }).map((item) => item.id);
    for (const id of ["priority", "engagement", "waiting-on", "linear-issue", "tags"]) {
      expect(ids).not.toContain(id);
    }
  });

  it("offers known and shared tags checked by membership, and toggles them", () => {
    const tags = buildThreadActionMenuItems({
      ...baseState,
      tags: ["mine"],
      knownTags: ["zeta", "alpha"],
    }).find((item) => item.id === "tags");
    expect(tags?.children?.map((child) => [child.id, child.checked ?? false])).toEqual([
      ["tag:alpha", false],
      ["tag:mine", true],
      ["tag:zeta", false],
      ["tag-new", false],
    ]);
    expect(tagToggleFromThreadAction("tag:mine", ["mine"])).toEqual({ tag: "mine", tagged: false });
    expect(tagToggleFromThreadAction("tag:a:b", ["mine"])).toEqual({ tag: "a:b", tagged: true });
    expect(tagToggleFromThreadAction("tag-new", ["mine"])).toBeUndefined();
    // A selection removes a tag only when every selected thread already has it.
    expect(sharedThreadTags([["a", "b"], ["b"]])).toEqual(["b"]);
    expect(sharedThreadTags([])).toEqual([]);
  });

  it("disables archive, moving and turning into a project while the thread is running", () => {
    const items = buildThreadActionMenuItems({
      ...baseState,
      isRunning: true,
      canTurnIntoProject: true,
      canContinueElsewhere: true,
    });
    expect(items.find((item) => item.id === "archive")?.disabled).toBe(true);
    expect(items.find((item) => item.id === "turn-into-project")?.disabled).toBe(true);
    expect(items.find((item) => item.id === "continue-elsewhere")?.disabled).toBe(true);
  });
});
