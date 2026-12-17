import { beforeEach, describe, expect, it, vi } from "vitest";

const { useExportJobProgress } = vi.hoisted(() => ({
  useExportJobProgress: vi.fn<
    (config: unknown) => { downloadReadyFile: () => void }
  >(() => ({
    downloadReadyFile: vi.fn(),
  })),
}));

vi.mock("@/v2/core/export-jobs", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/v2/core/export-jobs")>()),
  useExportJobProgress,
}));

import { useBankStatementExportProgress } from "./useBankStatementExportProgress";

describe("useBankStatementExportProgress", () => {
  beforeEach(() => useExportJobProgress.mockClear());

  it("mặc định nghe luồng SSE của V1", () => {
    useBankStatementExportProgress();
    expect(useExportJobProgress).toHaveBeenCalledWith(
      expect.objectContaining({
        streamPath:
          "/api/v1/bank-transactions-core/export/excel/progress/stream",
        processId: "bank-statement-xlsx-export",
      }),
    );
  });

  it("variant cashflow nghe luồng V2 cùng processId", () => {
    useBankStatementExportProgress("cashflow");
    expect(useExportJobProgress).toHaveBeenCalledWith(
      expect.objectContaining({
        streamPath:
          "/api/v2/cashflow-vouchers-management/export/excel/progress/stream",
        processId: "bank-statement-xlsx-export",
      }),
    );
  });

  it("cấu hình ổn định giữa các lần gọi (tránh kết nối SSE lại)", () => {
    useBankStatementExportProgress("cashflow");
    useBankStatementExportProgress("cashflow");
    const [a, b] = useExportJobProgress.mock.calls.map((c) => c[0]);
    expect(a).toBe(b);
  });
});
