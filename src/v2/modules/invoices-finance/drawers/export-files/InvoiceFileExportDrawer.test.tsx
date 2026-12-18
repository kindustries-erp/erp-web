import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  downloadSelectedFiles: vi.fn(),
  downloadRangeFiles: vi.fn(),
}));
const saveBlob = vi.hoisted(() => vi.fn());
const showToast = vi.hoisted(() => vi.fn());

vi.mock("../../api/invoiceFileExportApi", () => ({
  invoiceFileExportApi: api,
}));
vi.mock("@/v2/core/export-jobs", () => ({ saveBlob }));
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: (sel: (s: { showToast: typeof showToast }) => unknown) =>
    sel({ showToast }),
}));
vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (key: string, fallback?: string | Record<string, unknown>) => {
      if (typeof fallback !== "object") return fallback ?? key;
      return String(fallback.defaultValue ?? key).replace(
        /\{\{(\w+)\}\}/g,
        (_m, k: string) => String(fallback[k]),
      );
    },
    locale: "vi",
  }),
}));

import { InvoiceFileExportDrawer } from "./InvoiceFileExportDrawer";

function renderDrawer(selectedIds: string[], onClose = vi.fn()) {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  render(
    <InvoiceFileExportDrawer
      onClose={onClose}
      direction="IN"
      selectedIds={selectedIds}
    />,
    { wrapper },
  );
  return onClose;
}

const download = () => screen.getByRole("button", { name: "Tải file ZIP" });

describe("InvoiceFileExportDrawer", () => {
  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset());
    saveBlob.mockReset();
    showToast.mockReset();
  });

  it("có dòng đang chọn: mặc định tải PDF của các dòng đó, xong thì đóng", async () => {
    const blob = new Blob(["zip"]);
    api.downloadSelectedFiles.mockResolvedValue(blob);
    const onClose = renderDrawer(["a", "b"]);
    fireEvent.click(screen.getByRole("switch", { name: "XML" }));
    fireEvent.click(download());
    await waitFor(() =>
      expect(api.downloadSelectedFiles).toHaveBeenCalledWith(
        ["a", "b"],
        ["pdf", "xml"],
      ),
    );
    await waitFor(() =>
      expect(saveBlob).toHaveBeenCalledWith(blob, "hoa_don_mua_vao_2_hd.zip"),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it("không chọn dòng: tải theo kỳ với chiều của tab", async () => {
    api.downloadRangeFiles.mockResolvedValue(new Blob());
    renderDrawer([]);
    fireEvent.click(download());
    await waitFor(() => expect(api.downloadRangeFiles).toHaveBeenCalled());
    const [query, types] = api.downloadRangeFiles.mock.calls[0];
    expect(query).toMatchObject({ direction: "IN" });
    expect(query.date_from).toMatch(/^\d{4}-\d{2}-01$/);
    expect(types).toEqual(["pdf"]);
  });

  it("tắt hết loại file thì khóa nút tải; lỗi tải thì báo lỗi", async () => {
    api.downloadRangeFiles.mockRejectedValue(new Error(""));
    renderDrawer([]);
    fireEvent.click(screen.getByRole("switch", { name: "PDF" }));
    expect(screen.getByText("Chọn ít nhất một loại file")).toBeInTheDocument();
    expect(download()).toBeDisabled();
    fireEvent.click(screen.getByRole("switch", { name: "XML" }));
    fireEvent.click(download());
    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith({
        title: "Không tải được file",
        variant: "destructive",
      }),
    );
  });
});
