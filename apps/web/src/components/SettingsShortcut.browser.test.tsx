import { DEFAULT_RESOLVED_KEYBINDINGS } from "@t3tools/shared/keybindings";
import { expect, it, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";

import { render } from "../../test/render";

vi.mock(import("../state/server"), async (original) => {
  const actual = await original();
  const { Atom } = await import("effect/reactivity");
  return { ...actual, primaryServerKeybindingsAtom: Atom.make(DEFAULT_RESOLVED_KEYBINDINGS) };
});

import { registerSettingsCommands } from "./AppSidebarLayout";

it.each([
  { from: "a widget that swallows keys", path: "/", capture: undefined, opens: true },
  { from: "a shortcut recorder", path: "/", capture: "", opens: false },
  { from: "a settings page", path: "/settings/keybindings", capture: undefined, opens: false },
])("mod+, from $from: opens Settings = $opens", async ({ path, capture, opens }) => {
  using _platform = vi.spyOn(navigator, "platform", "get").mockReturnValue("Linux x86_64");
  await using screen = await render(
    <input data-keybinding-capture={capture} onKeyDown={(event) => event.stopPropagation()} />,
    { router: path },
  );
  using navigate = vi.spyOn(screen.router!, "navigate").mockResolvedValue(undefined);
  using _commands = { [Symbol.dispose]: registerSettingsCommands(screen.router!) };

  screen.container.querySelector("input")!.focus();
  await userEvent.keyboard("{Control>},{/Control}");

  expect(navigate.mock.calls).toEqual(opens ? [[{ to: "/settings" }]] : []);
});
