import type * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GarageCaseInvoiceLine } from "@/v2/core/cases-garage";
import { caseDetail } from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { caseInvoiceLinesApi } from "../api/caseInvoiceLinesApi";
import { useGarageCaseInvoiceLines } from "./useGarageCaseInvoiceLines";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));
vi.mock("../api/caseInvoiceLinesApi", () => ({
  caseInvoiceLinesApi: {
    list: vi.fn(),
    replace: vi.fn(),
    draftFromActual: vi.fn(),
  },
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

const saved: GarageCaseInvoiceLine = {
  id: "l1",
  lineNumber: 1,
  description: null,
  productCode: "DV01",
  productName: "Bảo dưỡng",
  productTypeCode: "DV",
  unitName: null,
  quantity: 1,
  unitPrice: 1_000,
  lineDiscountAmount: null,
  taxRate: null,
  amountBeforeTax: 1_000,
  amountWithTax: 1_000,
  sourceLineId: null,
};
const summary = {
  enabled: true,
  lineCount: 1,
  total: 1_000,
  caseTotal: 1_000,
  difference: 0,
  matched: true,
};
const record = () =>
  caseDetail({
    separateInvoiceLines: true,
    totalAmountWithTax: 1_000,
    invoiceLinesSummary: summary,
  });

describe("useGarageCaseInvoiceLines", () => {
  beforeEach(() => {
    vi.mocked(caseInvoiceLinesApi.list).mockResolvedValue({
      items: [saved],
      summary,
    });
    vi.mocked(caseInvoiceLinesApi.replace).mockReset();
    vi.mocked(caseInvoiceLinesApi.draftFromActual).mockReset();
  });

  it("tải dòng đã lưu; chưa đổi thì không dirty, tổng khớp", async () => {
    const { result } = renderHook(() => useGarageCaseInvoiceLines(record()), {
      wrapper,
    });
    await waitFor(() => expect(result.current.section.drafts).toHaveLength(1));
    expect(result.current.section.dirty).toBe(false);
    expect(result.current.section.balance.matched).toBe(true);
  });

  it("tắt chế độ khi còn dòng: xác nhận chỉ đổi nháp, bấm Lưu mới PUT cờ với items rỗng", async () => {
    vi.mocked(caseInvoiceLinesApi.replace).mockResolvedValue({
      items: [saved],
      summary: { ...summary, enabled: false },
    });
    const { result } = renderHook(() => useGarageCaseInvoiceLines(record()), {
      wrapper,
    });
    await waitFor(() => expect(result.current.section.drafts).toHaveLength(1));
    act(() => result.current.section.onToggle(false));
    expect(result.current.confirm).toEqual({ kind: "disable", count: 1 });
    act(() => result.current.confirmAction());
    expect(result.current.section.enabled).toBe(false);
    expect(result.current.section.dirty).toBe(true);
    expect(caseInvoiceLinesApi.replace).not.toHaveBeenCalled();
    act(() => result.current.section.onSave());
    await waitFor(() =>
      expect(caseInvoiceLinesApi.replace).toHaveBeenCalledWith(
        record().id,
        [],
        false,
      ),
    );
  });

  it("bật chế độ chỉ đổi nháp; Hoàn tác trả công tắc về; Lưu gửi cờ cùng bộ dòng", async () => {
    vi.mocked(caseInvoiceLinesApi.list).mockResolvedValue({
      items: [],
      summary: { ...summary, enabled: false, lineCount: 0, total: 0 },
    });
    vi.mocked(caseInvoiceLinesApi.replace).mockResolvedValue({
      items: [saved],
      summary,
    });
    const off = caseDetail({
      separateInvoiceLines: false,
      totalAmountWithTax: 1_000,
    });
    vi.mocked(caseInvoiceLinesApi.draftFromActual).mockResolvedValue({
      items: [],
      summary,
    });
    const { result } = renderHook(() => useGarageCaseInvoiceLines(off), {
      wrapper,
    });
    expect(result.current.section.dirty).toBe(false);
    act(() => result.current.section.onToggle(true));
    expect(result.current.confirm).toBeUndefined();
    expect(result.current.section.enabled).toBe(true);
    expect(result.current.section.dirty).toBe(true);
    act(() => result.current.section.onReset());
    expect(result.current.section.enabled).toBe(false);
    expect(result.current.section.dirty).toBe(false);

    act(() => result.current.section.onToggle(true));
    await waitFor(() => expect(result.current.section.loading).toBe(false));
    act(() => result.current.section.onAdd());
    const [draft] = result.current.section.drafts;
    act(() =>
      result.current.section.onChange([
        { ...draft, productName: "Bảo dưỡng", unitPrice: 1_000 },
      ]),
    );
    expect(result.current.section.balance.matched).toBe(true);
    act(() => result.current.section.onSave());
    await waitFor(() =>
      expect(caseInvoiceLinesApi.replace).toHaveBeenCalledWith(
        off.id,
        [
          expect.objectContaining({
            productName: "Bảo dưỡng",
            unitPrice: 1_000,
          }),
        ],
        true,
      ),
    );
  });

  it("xóa dòng có dữ liệu phải xác nhận; sao chép khi đã có dòng phải xác nhận", async () => {
    vi.mocked(caseInvoiceLinesApi.draftFromActual).mockResolvedValue({
      items: [
        {
          productName: "Công",
          unitPrice: 1_000,
          amountBeforeTax: 1_000,
          amountWithTax: 1_000,
        },
      ],
      summary,
    });
    const { result } = renderHook(() => useGarageCaseInvoiceLines(record()), {
      wrapper,
    });
    await waitFor(() => expect(result.current.section.drafts).toHaveLength(1));
    const key = result.current.section.drafts[0].key;
    act(() => result.current.section.onRemoveLine(key, 0));
    expect(result.current.confirm).toEqual({ kind: "remove", key, index: 0 });
    act(() => result.current.confirmAction());
    expect(result.current.section.drafts).toHaveLength(0);
    expect(result.current.section.dirty).toBe(true);
    act(() => result.current.section.onReset());
    act(() => result.current.section.onCopyFromActual());
    expect(result.current.confirm).toEqual({ kind: "copy" });
    act(() => result.current.confirmAction());
    await waitFor(() =>
      expect(result.current.section.drafts[0]?.productName).toBe("Công"),
    );
  });

  it("lưu gửi PUT cả bộ theo bảng đang sửa", async () => {
    vi.mocked(caseInvoiceLinesApi.replace).mockResolvedValue({
      items: [{ ...saved, unitPrice: 1_000.5, amountWithTax: 1_000.5 }],
      summary,
    });
    const { result } = renderHook(() => useGarageCaseInvoiceLines(record()), {
      wrapper,
    });
    await waitFor(() => expect(result.current.section.drafts).toHaveLength(1));
    const [draft] = result.current.section.drafts;
    act(() =>
      result.current.section.onChange([{ ...draft, unitPrice: 1_000.5 }]),
    );
    expect(result.current.section.dirty).toBe(true);
    act(() => result.current.section.onSave());
    await waitFor(() =>
      expect(caseInvoiceLinesApi.replace).toHaveBeenCalledWith(
        record().id,
        [expect.objectContaining({ lineNumber: 1, unitPrice: 1_000.5 })],
        undefined,
      ),
    );
  });

  it("bật chế độ khi chưa có dòng nào thì để bảng trống; bấm Sao chép mới điền từ dịch vụ thực làm", async () => {
    vi.mocked(caseInvoiceLinesApi.list).mockResolvedValue({
      items: [],
      summary: { ...summary, enabled: false, lineCount: 0, total: 0 },
    });
    vi.mocked(caseInvoiceLinesApi.draftFromActual).mockResolvedValue({
      items: [
        {
          productName: "Công",
          unitPrice: 1_000,
          amountBeforeTax: 1_000,
          amountWithTax: 1_000,
        },
      ],
      summary,
    });
    const off = caseDetail({
      separateInvoiceLines: false,
      totalAmountWithTax: 1_000,
    });
    const { result } = renderHook(() => useGarageCaseInvoiceLines(off), {
      wrapper,
    });
    act(() => result.current.section.onToggle(true));
    await waitFor(() => expect(result.current.section.loading).toBe(false));
    expect(result.current.section.drafts).toHaveLength(0);
    expect(result.current.section.saveBlocked).toBe(true);
    expect(caseInvoiceLinesApi.draftFromActual).not.toHaveBeenCalled();

    act(() => result.current.section.onCopyFromActual());
    await waitFor(() =>
      expect(result.current.section.drafts[0]?.productName).toBe("Công"),
    );
    expect(result.current.section.enabled).toBe(true);
    expect(result.current.section.dirty).toBe(true);
    expect(caseInvoiceLinesApi.replace).not.toHaveBeenCalled();
  });

  it("bật lại khi đã có dòng lưu trước đó thì không tự sao chép", async () => {
    const off = caseDetail({
      separateInvoiceLines: false,
      totalAmountWithTax: 1_000,
      invoiceLinesSummary: { ...summary, enabled: false },
    });
    const { result } = renderHook(() => useGarageCaseInvoiceLines(off), {
      wrapper,
    });
    act(() => result.current.section.onToggle(true));
    await waitFor(() => expect(result.current.section.drafts).toHaveLength(1));
    expect(caseInvoiceLinesApi.draftFromActual).not.toHaveBeenCalled();
  });
});
