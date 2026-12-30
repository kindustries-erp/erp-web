import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import { invoiceLinesExportApi } from "../../api/invoiceLinesExportApi";
import { useInvoiceLinesExport } from "./useInvoiceLinesExport";

const status = vi.hoisted(() => ({ value: "RUNNING" }));
vi.mock("../../api/invoiceLinesExportApi", async (original) => ({
  ...(await original<typeof import("../../api/invoiceLinesExportApi")>()),
  invoiceLinesExportApi: {
    startBackgroundExport: vi.fn().mockResolvedValue({ jobId: "j1" }),
    listBackgroundHistory: vi.fn(async () => ({
      items: [
        {
          jobId: "j1",
          fileName: "a.xlsx",
          status: status.value,
          current: 50,
          total: 100,
          canDownload: status.value === "COMPLETED",
          createdAt: "2026-12-30T00:00:00Z",
        },
      ],
      total: 1,
    })),
    downloadBackgroundFile: vi.fn().mockResolvedValue(new Blob()),
  },
}));
vi.mock("@/v2/core/export-jobs/helpers/saveBlob", () => ({
  saveBlob: vi.fn(),
}));

it("nhiều bảng kê cùng mở thì file chỉ tải về một lần", async () => {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const query = createInitialQuery({});
  const { result } = renderHook(
    () => [
      useInvoiceLinesExport({ direction: "IN" }, query),
      useInvoiceLinesExport({ direction: "OUT" }, query),
    ],
    { wrapper },
  );
  await waitFor(() => expect(result.current[1].busy).toBe(true));
  await act(async () => result.current[0].start());
  status.value = "COMPLETED";
  await act(() => client.invalidateQueries());
  await waitFor(() =>
    expect(invoiceLinesExportApi.downloadBackgroundFile).toHaveBeenCalled(),
  );
  await waitFor(() => expect(result.current[1].busy).toBe(false));
  expect(invoiceLinesExportApi.downloadBackgroundFile).toHaveBeenCalledTimes(1);
});
