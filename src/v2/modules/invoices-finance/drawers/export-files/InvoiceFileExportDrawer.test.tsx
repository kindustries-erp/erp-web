import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  preview: vi.fn(),
  download: vi.fn(),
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

const counted = {
  invoiceCount: 2,
  limit: 500,
  overLimit: false,
  invoicesWithFiles: 2,
  fileCount: 3,
  knownBytes: 3 * 1024 * 1024,
  unknownSizeCount: 0,
};
const ready = () => waitFor(() => expect(download()).toBeEnabled());
const download = () => screen.getByRole("button", { name: "Tải file ZIP" });

describe("InvoiceFileExportDrawer", () => {
  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset());
    saveBlob.mockReset();
    showToast.mockReset();
    api.preview.mockResolvedValue(counted);
  });

  it("có dòng đang chọn: đếm trước, tải đúng loại file rồi đóng", async () => {
    const blob = new Blob(["zip"]);
    api.download.mockResolvedValue(blob);
    const onClose = renderDrawer(["a", "b"]);
    fireEvent.click(screen.getByRole("switch", { name: "XML" }));
    expect(await screen.findByText(/2 hóa đơn, 2 có file/)).toBeInTheDocument();
    expect(screen.getByText(/3 MB/)).toBeInTheDocument();
    await ready();
    fireEvent.click(download());
    await waitFor(() =>
      expect(saveBlob).toHaveBeenCalledWith(blob, "hoa_don_mua_vao_2_hd.zip"),
    );
    const body = { types: ["pdf", "xml"], ids: ["a", "b"] };
    expect(api.preview).toHaveBeenLastCalledWith(body);
    expect(api.download).toHaveBeenCalledWith(body);
    expect(onClose).toHaveBeenCalled();
  });

  it("không chọn dòng: tải theo kỳ với chiều của tab", async () => {
    api.download.mockResolvedValue(new Blob());
    renderDrawer([]);
    await ready();
    fireEvent.click(download());
    await waitFor(() => expect(api.download).toHaveBeenCalled());
    const [body] = api.download.mock.calls[0];
    expect(body).toMatchObject({ direction: "IN", types: ["pdf"] });
    expect(body.date_from).toMatch(/^\d{4}-\d{2}-01$/);
  });

  it("quá giới hạn hoặc không có file thì khóa nút và nói rõ lý do", async () => {
    api.preview.mockResolvedValueOnce({
      ...counted,
      invoiceCount: 2760,
      overLimit: true,
      fileCount: 0,
    });
    renderDrawer([]);
    expect(
      await screen.findByText(/2\.760 hóa đơn.*tối đa 500/),
    ).toBeInTheDocument();
    expect(download()).toBeDisabled();

    api.preview.mockResolvedValueOnce({
      ...counted,
      invoicesWithFiles: 0,
      fileCount: 0,
    });
    fireEvent.click(screen.getByRole("switch", { name: "XML" }));
    expect(
      await screen.findByText(/không có hóa đơn nào có file/i),
    ).toBeInTheDocument();
    expect(download()).toBeDisabled();
  });

  it("tắt hết loại file thì khóa nút tải; lỗi tải thì báo lỗi", async () => {
    api.download.mockRejectedValue(new Error(""));
    renderDrawer([]);
    fireEvent.click(screen.getByRole("switch", { name: "PDF" }));
    expect(screen.getByText("Chọn ít nhất một loại file")).toBeInTheDocument();
    expect(download()).toBeDisabled();
    fireEvent.click(screen.getByRole("switch", { name: "XML" }));
    await ready();
    fireEvent.click(download());
    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith({
        title: "Không tải được file",
        variant: "destructive",
      }),
    );
  });

  it("đếm trước lỗi vẫn cho tải; đóng drawer giữa chừng vẫn lưu file, không gọi đóng lần nữa", async () => {
    api.preview.mockRejectedValue(new Error("mất mạng"));
    let finish: (blob: Blob) => void = () => undefined;
    api.download.mockReturnValue(
      new Promise<Blob>((resolve) => {
        finish = resolve;
      }),
    );
    const onClose = renderDrawer(["a"]);
    expect(await screen.findByText(/Không đếm được|mất mạng/)).toBeVisible();
    await ready();
    fireEvent.click(download());
    await waitFor(() => expect(api.download).toHaveBeenCalled());
    cleanup();
    finish(new Blob());
    await waitFor(() => expect(saveBlob).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
  });
});
