import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createGarageCaseEntryDraft,
  GarageCasePrintKind,
  type GarageCaseDetail,
} from "@/v2/core/cases-garage";
import {
  caseDetail,
  caseLine,
} from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import "../garageCasesPage.locale";
import { casesKeys } from "../api/queries/casesKeys";
import {
  useGarageCaseProfitPrint,
  type GarageCaseProfitPrintInput,
} from "./useGarageCaseProfitPrint";

const PROFIT = GarageCasePrintKind.EXPECTED_PROFIT;
const KEY = casesKeys.detailResource("case-1", "record");
const showToast = vi.fn();
const print = vi.fn();

const recordWith = (partsCost: number | null) =>
  caseDetail({
    id: "case-1",
    origin: "NATIVE",
    services: [caseLine({ id: "a", productTypeCode: "PT", partsCost })],
  });
const missing = recordWith(null);
const complete = recordWith(100_000);

const setup = (patch: Partial<GarageCaseProfitPrintInput> = {}) => {
  const client = new QueryClient();
  const initial: GarageCaseProfitPrintInput = {
    caseId: "case-1",
    record: missing,
    edit: { editing: false, dirty: false, saving: false, onStart: vi.fn() },
    save: vi.fn().mockResolvedValue(true),
    print,
    ...patch,
  };
  client.setQueryData(KEY, initial.record);
  const view = renderHook((props) => useGarageCaseProfitPrint(props), {
    initialProps: initial,
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  return { ...view, client, initial };
};

const editingOf = (record: GarageCaseDetail, dirty = true) => ({
  draft: createGarageCaseEntryDraft(record),
  edit: { editing: true, dirty, saving: false },
});

beforeEach(() => {
  print.mockReset();
  showToast.mockReset();
  useV2ToastStore.setState({ showToast } as never);
  window.history.replaceState(null, "", "/x?open=case-1");
});

describe("useGarageCaseProfitPrint", () => {
  it("loại khác, hoặc đủ giá vốn thì in thẳng", () => {
    const { result } = setup();
    act(() => result.current.onPrint(GarageCasePrintKind.REPAIR_QUOTE));
    expect(print).toHaveBeenLastCalledWith(GarageCasePrintKind.REPAIR_QUOTE);
    const ready = setup({ record: complete });
    act(() => ready.result.current.onPrint(PROFIT));
    expect(print).toHaveBeenLastCalledWith(PROFIT);
    expect(ready.initial.save).not.toHaveBeenCalled();
  });

  it("đang xem mà thiếu giá vốn: bật sửa và mở modal, không in", () => {
    const { result, rerender, initial } = setup();
    act(() => {
      result.current.onPrint(PROFIT);
      rerender({ ...initial, ...editingOf(missing, false) });
    });
    expect(initial.edit.onStart).toHaveBeenCalledTimes(1);
    expect(result.current.internalPrint.open).toBe(true);
    expect(print).not.toHaveBeenCalled();
  });

  it("không có quyền sửa: chỉ báo số dòng thiếu", () => {
    const { result } = setup({
      edit: { editing: false, dirty: false, saving: false },
    });
    act(() => result.current.onPrint(PROFIT));
    expect(print).not.toHaveBeenCalled();
    expect(result.current.internalPrint.open).toBe(false);
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: expect.stringContaining("1 hạng mục"),
        variant: "destructive",
      }),
    );
  });

  it("Lưu và in: chỉ in sau khi phiên sửa đóng và có số mới", async () => {
    const { result, rerender, client, initial } = setup(editingOf(missing));
    act(() => result.current.onPrint(PROFIT));
    expect(result.current.internalPrint.open).toBe(true);
    client.setQueryData(KEY, complete);
    await act(async () => result.current.internalPrint.onSaveAndPrint());
    expect(result.current.internalPrint.open).toBe(false);
    expect(print).not.toHaveBeenCalled();
    const viewing = { ...initial, draft: undefined, edit: initial.edit };
    viewing.edit = { ...initial.edit, editing: false, dirty: false };
    // Màn hình còn phiếu cũ thì chưa in.
    rerender(viewing);
    expect(print).not.toHaveBeenCalled();
    rerender({ ...viewing, record: client.getQueryData(KEY) });
    expect(print).toHaveBeenCalledTimes(1);
    expect(print).toHaveBeenCalledWith(PROFIT);
  });

  it("lưu lỗi: không in, modal vẫn mở để giữ số đã nhập", async () => {
    const { result } = setup({
      ...editingOf(missing),
      save: vi.fn().mockResolvedValue(false),
    });
    act(() => result.current.onPrint(PROFIT));
    await act(async () => result.current.internalPrint.onSaveAndPrint());
    expect(result.current.internalPrint.open).toBe(true);
    expect(print).not.toHaveBeenCalled();
  });

  it("lưu xong nhưng không tải lại được phiếu: báo lỗi, không in số cũ", async () => {
    const { result, client } = setup(editingOf(complete));
    await act(() =>
      client.invalidateQueries({ queryKey: KEY, refetchType: "none" }),
    );
    await act(async () => result.current.onPrint(PROFIT));
    expect(print).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });

  it("đang sửa, đủ giá vốn: còn thay đổi thì lưu trước, chưa đổi gì thì in thẳng", async () => {
    const dirty = setup({ record: complete, ...editingOf(complete) });
    await act(async () => dirty.result.current.onPrint(PROFIT));
    expect(dirty.initial.save).toHaveBeenCalledTimes(1);
    const clean = setup({ record: complete, ...editingOf(complete, false) });
    act(() => clean.result.current.onPrint(PROFIT));
    expect(clean.initial.save).not.toHaveBeenCalled();
    expect(print).toHaveBeenCalledTimes(1);
  });

  it("openMode=profit: chờ sẵn sàng rồi chạy một lần và bỏ tham số khỏi URL", () => {
    window.history.replaceState(null, "", "/x?open=case-1&openMode=profit");
    const onStart = vi.fn();
    const { rerender, initial } = setup({
      openProfit: true,
      edit: { editing: false, dirty: false, saving: false },
    });
    expect(onStart).not.toHaveBeenCalled();
    const ready = { ...initial, edit: { ...initial.edit, onStart } };
    rerender(ready);
    rerender({ ...ready });
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe("?open=case-1");
  });
});
