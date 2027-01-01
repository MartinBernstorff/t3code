import { settlePromise } from "@t3tools/client-runtime/state/runtime";
import { AsyncResult } from "effect/reactivity";

import { readLocalApi } from "../localApi";

/** Asks once for all the running threads a settle would stop. */
export async function confirmStopAndSettle(runningThreads: ReadonlyArray<{ title: string }>) {
  const localApi = readLocalApi();
  const [first] = runningThreads;
  if (first === undefined) return AsyncResult.success(true);
  if (!localApi) return AsyncResult.success(false);
  const message =
    runningThreads.length === 1
      ? `Stop and settle "${first.title}"?\nThis thread is still in progress. Settling it stops the agent.`
      : `Stop and settle ${runningThreads.length} threads?\nThese threads are still in progress. Settling them stops their agents.`;
  return settlePromise(() =>
    localApi.dialogs.confirm(message, {
      variant: "destructive",
      confirmLabel: "Stop and settle",
    }),
  );
}
