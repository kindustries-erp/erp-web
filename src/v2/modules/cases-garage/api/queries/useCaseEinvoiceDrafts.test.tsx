import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { GarageCaseEinvoiceRole } from "@/v2/core/cases-garage";
import { caseEinvoiceDraftsApi } from "../caseEinvoiceDraftsApi";
import {
  caseEinvoiceDraftsKey,
  useCaseEinvoiceDraftMutations,
  useCaseEinvoiceDraftsQuery,
} from "./useCaseEinvoiceDrafts";

vi.mock("../caseEinvoiceDraftsApi", () => ({
  caseEinvoiceDraftsApi: {
    list: vi.fn(),
    create: vi.fn(),
    preview: vi.fn(),
    pdf: vi.fn(),
    refresh: vi.fn(),
  },
}));

const api = vi.mocked(caseEinvoiceDraftsApi);
const PDF = { fileName: "a.pdf", base64: "JVBER" };

function render<T>(hook: () => T) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const view = renderHook(hook, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  return { ...view, invalidate };
}

beforeEach(() => {
  api.list.mockReset().mockResolvedValue({ items: [] } as never);
  api.create
    .mockReset()
    .mockResolvedValue({ created: true, draft: { id: "d1" } } as never);
  api.preview.mockReset().mockResolvedValue(PDF);
  api.pdf.mockReset().mockResolvedValue(PDF);
  api.refresh.mockReset().mockResolvedValue({ id: "d1" } as never);
});

describe("useCaseEinvoiceDraftsQuery", () => {
  it("tải theo phiếu; tắt thì không tải", async () => {
    const { result } = render(() => useCaseEinvoiceDraftsQuery("c1"));
    await waitFor(() => expect(result.current.data).toEqual({ items: [] }));
    render(() => useCaseEinvoiceDraftsQuery("c2", false));
    expect(api.list).toHaveBeenCalledTimes(1);
  });
});

describe("useCaseEinvoiceDraftMutations", () => {
  it("tạo nháp: gọi callback và tải lại danh sách nháp", async () => {
    const onCreated = vi.fn();
    const { result, invalidate } = render(() =>
      useCaseEinvoiceDraftMutations("c1", { onCreated }),
    );
    act(() => result.current.create(GarageCaseEinvoiceRole.INSURER));
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
    expect(api.create).toHaveBeenCalledWith("c1", "INSURER");
    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: caseEinvoiceDraftsKey("c1"),
      }),
    );
  });

  it("tạo lỗi: báo lỗi và vẫn tải lại (backend ghi nháp FAILED)", async () => {
    api.create.mockRejectedValueOnce(new Error("x"));
    const onError = vi.fn();
    const { result, invalidate } = render(() =>
      useCaseEinvoiceDraftMutations("c1", { onError }),
    );
    act(() => result.current.create(GarageCaseEinvoiceRole.CUSTOMER));
    await waitFor(() => expect(onError).toHaveBeenCalled());
    await waitFor(() => expect(invalidate).toHaveBeenCalled());
  });

  it("xem trước và PDF nháp trả file qua onPdf", async () => {
    const onPdf = vi.fn();
    const { result } = render(() =>
      useCaseEinvoiceDraftMutations("c1", { onPdf }),
    );
    act(() => result.current.preview(GarageCaseEinvoiceRole.CUSTOMER));
    await waitFor(() => expect(onPdf).toHaveBeenCalledWith(PDF));
    act(() => result.current.pdf("d1"));
    await waitFor(() => expect(onPdf).toHaveBeenCalledTimes(2));
    expect(api.pdf).toHaveBeenCalledWith("c1", "d1");
  });

  it("cập nhật trạng thái theo id nháp", async () => {
    const { result } = render(() => useCaseEinvoiceDraftMutations("c1"));
    act(() => result.current.refresh("d1"));
    await waitFor(() => expect(api.refresh).toHaveBeenCalledWith("c1", "d1"));
  });
});
