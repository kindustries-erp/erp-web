import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";

import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";
import { caseProgressKeys } from "./caseProgressKeys";
import { caseWorkshopKeys } from "./caseWorkshopKeys";
import { casesDashboardKeys } from "./casesDashboardKeys";
import { casesKeys } from "./casesKeys";
import { invalidateCaseData } from "./invalidateCaseData";

describe("invalidateCaseData", () => {
  it("làm mới cả phiếu dịch vụ lẫn Tiến độ xưởng, Kanban và sơ đồ", async () => {
    const client = new QueryClient();
    const spy = vi.spyOn(client, "invalidateQueries");
    await invalidateCaseData(client);
    const keys = spy.mock.calls.map(([filters]) => filters?.queryKey);
    expect(keys).toEqual([
      casesKeys.all,
      casesDashboardKeys.all,
      caseProgressKeys.all,
      caseWorkshopKeys.all,
      v2TraceabilityKeys.all,
      ["v2-garage-stock"],
    ]);
  });
});
