import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";
import { cashflowManagementKeys as keys } from "../queries/cashflowManagementKeys";
import { invalidateCashflow } from "./invalidateCashflow";

describe("invalidateCashflow", () => {
  it("làm cũ chi tiết dòng tiền và sơ đồ của mọi chứng từ, không đụng cache khác", () => {
    const client = new QueryClient();
    const stale = (key: readonly unknown[]) =>
      client.getQueryState(key)?.isInvalidated;
    const graphs = ["v1", "i1"].map((id) => v2TraceabilityKeys.graph(id));
    for (const key of [keys.detail("v1"), ...graphs, ["other"]])
      client.setQueryData(key, {});

    invalidateCashflow(client);

    expect(stale(keys.detail("v1"))).toBe(true);
    expect(graphs.map(stale)).toEqual([true, true]);
    expect(stale(["other"])).toBe(false);
  });
});
