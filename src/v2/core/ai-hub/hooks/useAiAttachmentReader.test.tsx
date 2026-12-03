import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AiInvoiceApi, AiInvoicePreview } from "../aiHub.type";
import { useAiAttachmentReader } from "./useAiAttachmentReader";
import { useAiAttachmentFiles } from "./useAiAttachmentFiles";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({ t: (_k: string, d?: string) => d ?? _k }),
}));

const preview = (status: "NEW" | "MATCHED"): AiInvoicePreview => ({
  invoice: {
    sellerName: null,
    sellerTaxCode: null,
    invoiceNo: null,
    invoiceDate: null,
    total: null,
  },
  lines: [
    {
      itemName: "Keo",
      itemCode: "K1",
      unit: null,
      qtyRequested: 2,
      estUnitPrice: 10,
      itemType: "VT",
      lineType: "GOODS",
      match: { status },
    },
  ],
  warnings: [],
  ai: { tier: "low", model: "m", latencyMs: 1 },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

const source = (id: string) => ({
  id,
  name: `${id}.png`,
  load: () =>
    Promise.resolve(new File(["x"], `${id}.png`, { type: "image/png" })),
});

function setup(opts: {
  status: "NEW" | "MATCHED";
  canCreateItems?: boolean;
  hasLines?: boolean;
  previewFails?: boolean;
}) {
  const api: AiInvoiceApi = {
    previewInvoice: opts.previewFails
      ? vi.fn().mockRejectedValue(new Error("boom"))
      : vi.fn().mockResolvedValue(preview(opts.status)),
    createRequest: vi.fn(),
    ensureItems: vi.fn().mockResolvedValue([
      {
        id: "i1",
        itemCode: "VT-0001",
        itemName: "Keo",
        itemType: "VT",
        created: true,
      },
    ]),
  };
  const onApply = vi.fn();
  const hook = renderHook(
    () =>
      useAiAttachmentReader({
        api,
        canCreateItems: opts.canCreateItems ?? true,
        hasExistingLines: () => opts.hasLines ?? false,
        onApply,
      }),
    { wrapper },
  );
  return { api, onApply, hook };
}

describe("useAiAttachmentReader", () => {
  it("bảng trống, hàng đã có mã: điền thẳng (append), không hỏi gì", async () => {
    const { onApply, hook } = setup({ status: "MATCHED" });
    await act(() => hook.result.current.read([source("a"), source("b")]));
    expect(onApply).toHaveBeenCalledWith(
      [expect.objectContaining({ itemCode: "K1", qty: 4 })],
      "append",
    );
    expect(hook.result.current.merge.open).toBe(false);
  });

  it("bảng có dòng: hỏi thêm/thay, rồi hỏi tạo món mới và gắn mã vừa tạo", async () => {
    const { api, onApply, hook } = setup({ status: "NEW", hasLines: true });
    await act(() => hook.result.current.read([source("a")]));
    expect(hook.result.current.merge.open).toBe(true);

    act(() => hook.result.current.merge.choose("replace"));
    expect(hook.result.current.newItems.open).toBe(true);
    expect(hook.result.current.newItems.drafts[0].selected).toBe(true);

    act(() => hook.result.current.newItems.confirm());
    await waitFor(() => expect(onApply).toHaveBeenCalled());
    expect(api.ensureItems).toHaveBeenCalledWith([
      { itemName: "Keo", itemCode: "K1", itemType: "VT" },
    ]);
    expect(onApply).toHaveBeenCalledWith(
      [expect.objectContaining({ itemCode: "VT-0001", isNew: false })],
      "replace",
    );
  });

  it("không có quyền tạo mã: điền dòng mới với mã trống, không gọi tạo", async () => {
    const { api, onApply, hook } = setup({
      status: "NEW",
      canCreateItems: false,
    });
    await act(() => hook.result.current.read([source("a")]));
    expect(api.ensureItems).not.toHaveBeenCalled();
    expect(onApply).toHaveBeenCalledWith(
      [expect.objectContaining({ itemCode: "", isNew: true })],
      "append",
    );
  });

  it("bỏ qua tạo món mới: điền dòng với mã trống", async () => {
    const { onApply, hook } = setup({ status: "NEW" });
    await act(() => hook.result.current.read([source("a")]));
    act(() => hook.result.current.newItems.skip());
    expect(onApply).toHaveBeenCalledWith(
      [expect.objectContaining({ itemCode: "" })],
      "append",
    );
  });

  it("đọc lỗi: ghi lỗi theo tệp, không điền dòng", async () => {
    const { onApply, hook } = setup({ status: "MATCHED", previewFails: true });
    await act(() => hook.result.current.read([source("a")]));
    expect(hook.result.current.errors.a).toBeTruthy();
    expect(onApply).not.toHaveBeenCalled();
  });
});

describe("useAiAttachmentFiles", () => {
  it("thêm, bật lưu, bỏ tệp đã lưu", () => {
    const { result } = renderHook(() => useAiAttachmentFiles());
    act(() =>
      result.current.add([new File(["x"], "a.pdf"), new File(["y"], "b.png")]),
    );
    const [first, second] = result.current.files;
    expect(first.save).toBe(false);
    act(() => result.current.toggleSave(first.id, true));
    expect(result.current.files[0].save).toBe(true);
    act(() => result.current.dropSaved([first.id]));
    expect(result.current.files.map((f) => f.id)).toEqual([second.id]);
    expect(result.current.sources[0].name).toBe("b.png");
  });
});
