import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  caseDetail,
  caseLine,
  quoteDetail,
} from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { GarageCaseEntrySaveStep } from "@/v2/core/cases-garage";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { CaseEntrySaveError } from "../api/queries/useCaseEntryMutations";
import { useGarageCaseEntryEdit } from "./useGarageCaseEntryEdit";

const mocks = vi.hoisted(() => ({
  config: {
    editing: true,
    dirty: false,
    payload: {} as Record<string, unknown>,
    onStart: vi.fn() as (() => void) | undefined,
    onCancel: vi.fn(),
    onSave: vi.fn(),
    saving: false,
    form: undefined,
  },
  saveEntry: vi.fn(),
  revert: vi.fn(),
}));

vi.mock("./useGarageCaseConfigEdit", () => ({
  useGarageCaseConfigEdit: () => mocks.config,
}));
vi.mock("../api/queries/useCaseEntryMutations", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCaseEntryMutations: () => ({
    saveEntry: mocks.saveEntry,
    saving: false,
    revert: mocks.revert,
    reverting: false,
  }),
}));

const record = caseDetail({
  services: [caseLine({ id: "a" }), caseLine({ id: "b", lineNumber: 2 })],
});
const showToast = vi.fn();

const setup = () =>
  renderHook(() =>
    useGarageCaseEntryEdit({ caseId: "case-1", record, onStart: vi.fn() }),
  );

beforeEach(() => {
  Object.assign(mocks.config, {
    editing: true,
    dirty: false,
    payload: {},
    onStart: vi.fn(),
  });
  mocks.config.onCancel.mockReset();
  mocks.saveEntry.mockReset().mockResolvedValue(undefined);
  mocks.revert.mockReset().mockResolvedValue(undefined);
  showToast.mockReset();
  useV2ToastStore.setState({ showToast } as never);
});

describe("useGarageCaseEntryEdit", () => {
  it("mở phiên sửa thì có bản nháp từ phiếu, chưa đổi thì không dirty", () => {
    const { result } = setup();
    expect(result.current.entry?.draft.lines.map((l) => l.key)).toEqual([
      "a",
      "b",
    ]);
    expect(result.current.dirty).toBe(false);
    expect(result.current.onRevert).toBeUndefined();
  });

  it("nhập thuế suất vào phiếu chưa có thuế thì tự bật Xuất hóa đơn", () => {
    const untaxed = caseDetail({
      services: [caseLine({ id: "a", taxRate: null })],
    });
    const { result } = renderHook(() =>
      useGarageCaseEntryEdit({
        caseId: "case-1",
        record: untaxed,
        onStart: vi.fn(),
      }),
    );
    const entry = () => result.current.entry!;
    expect(entry().draft.quote.wantsInvoice).toBe(false);
    act(() =>
      entry().onLinesChange(
        entry().draft.lines.map((l) => ({ ...l, taxRate: 8 })),
      ),
    );
    expect(entry().draft.lines[0].taxRate).toBe(8);
    expect(entry().draft.quote.wantsInvoice).toBe(true);
  });

  it("sửa đầu phiếu và thêm dòng thì dirty; Lưu gửi plan rồi thoát sửa", async () => {
    const { result } = setup();
    act(() =>
      result.current.entry?.onHeaderChange({
        ...result.current.entry.draft.header,
        diagnosis: "Kèn hỏng",
      }),
    );
    act(() =>
      result.current.entry?.onQuoteChange({
        ...result.current.entry.draft.quote,
        brokerName: "Bình",
      }),
    );
    act(() => result.current.entry?.onAddLine("DV"));
    const added = result.current.entry!.draft.lines[2];
    act(() =>
      result.current.entry?.onLinesChange([
        ...result.current.entry.draft.lines.slice(0, 2),
        { ...added, productName: "Công sửa" },
      ]),
    );
    expect(result.current.dirty).toBe(true);
    await act(async () => result.current.onSave());
    expect(mocks.saveEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        header: { diagnosis: "Kèn hỏng" },
        quote: { brokerName: "Bình" },
        addedLines: [
          expect.objectContaining({
            productName: "Công sửa",
            productTypeCode: "DV",
          }),
        ],
      }),
    );
    expect(mocks.config.onCancel).toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "success" }),
    );
  });

  it("phiếu KGara còn số cũ lệch: tắt bật bảo hiểm rồi Lưu thì gửi để server tính lại", async () => {
    const stale = caseDetail({
      origin: "KGARA_SYNC",
      services: [caseLine({ id: "a" })],
      quoteDetail: quoteDetail({
        isInsuranceVehicle: true,
        insurerName: "Bảo hiểm A",
        wantsInvoice: true,
      }),
      totalAmountWithTax: 3_510_000,
      insurerReceivableAmount: 0,
      customerReceivableAmount: 5_994_000,
      sourceValues: { totalAmountWithTax: "5994000.00", quoteDetail: {} },
    });
    const { result } = renderHook(() =>
      useGarageCaseEntryEdit({
        caseId: "case-1",
        record: stale,
        onStart: vi.fn(),
      }),
    );
    expect(result.current.dirty).toBe(false);
    for (const isInsuranceVehicle of [false, true])
      act(() =>
        result.current.entry?.onQuoteChange({
          ...result.current.entry.draft.quote,
          isInsuranceVehicle,
        }),
      );
    expect(result.current.dirty).toBe(true);
    await act(async () => result.current.onSave());
    expect(mocks.saveEntry).toHaveBeenCalledWith(
      expect.objectContaining({ quote: { insuranceSplitWithTax: true } }),
    );
  });

  describe("Nội bộ thanh toán của phiếu cũ", () => {
    const old = (patch: Parameters<typeof caseDetail>[0] = {}) =>
      caseDetail({
        customerPhone: "0912345678",
        services: [caseLine({ id: "a", taxRate: null })],
        quoteDetail: quoteDetail({
          wantsInvoice: true,
          generalCommissionAmount: 100_000,
        }),
        ...patch,
      });
    const open = (record: ReturnType<typeof caseDetail>) =>
      renderHook(() =>
        useGarageCaseEntryEdit({
          caseId: "case-1",
          record,
          onStart: vi.fn(),
        }),
      ).result;

    it("chưa đổi ô nào vẫn lưu được để tính lại, đóng thì không hỏi", async () => {
      const result = open(old());
      expect(result.current.dirty).toBe(false);
      expect(result.current.saveDisabled).toBe(false);
      await act(async () => result.current.onSave());
      expect(mocks.saveEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          quote: { generalCommissionAmount: 100_000 },
        }),
      );
    });

    it("đã tính theo cách mới, hoặc đã hoàn thành và có thu tiền: không gửi lại", () => {
      const applied = old({
        quoteDetail: quoteDetail({
          wantsInvoice: true,
          generalCommissionAmount: 100_000,
          internalPaymentApplied: true,
        }),
      });
      expect(open(applied).current.saveDisabled).toBe(true);
      const collected = old({
        origin: "NATIVE",
        status: "COMPLETED",
        paidAmount: 50_000,
      });
      expect(open(collected).current.saveDisabled).toBe(true);
    });

    it("phiếu đã có hóa đơn: hỏi trước, chọn Xem lại thì không lưu", async () => {
      const result = open(old({ linkedInvoiceOutCount: 1 }));
      act(() => result.current.onSave());
      expect(result.current.invoiceWarning.open).toBe(true);
      await act(async () => result.current.invoiceWarning.onCancel());
      expect(mocks.saveEntry).not.toHaveBeenCalled();
      expect(result.current.invoiceWarning.open).toBe(false);
      act(() => result.current.onSave());
      await act(async () => result.current.invoiceWarning.onConfirm());
      expect(mocks.saveEntry).toHaveBeenCalledTimes(1);
    });

    it("lớn hơn phần khách trả thì không cho lưu", async () => {
      const result = open(old());
      act(() =>
        result.current.entry?.onQuoteChange({
          ...result.current.entry.draft.quote,
          generalCommissionAmount: 9_000_000,
        }),
      );
      await act(async () => result.current.onSave());
      expect(mocks.saveEntry).not.toHaveBeenCalled();
      expect(result.current.entry?.errors?.quote).toEqual([
        "generalCommissionAmount",
      ]);
    });
  });

  it("bản nháp sai thì không gửi, báo lỗi theo ô", async () => {
    const { result } = setup();
    act(() =>
      result.current.entry?.onHeaderChange({
        ...result.current.entry.draft.header,
        licensePlate: "",
      }),
    );
    await act(async () => result.current.onSave());
    expect(mocks.saveEntry).not.toHaveBeenCalled();
    expect(result.current.entry?.errors?.header).toEqual(["licensePlate"]);
  });

  describe("phiếu ERP đang xuất hóa đơn mà thiếu thuế suất", () => {
    const setupUntaxed = () => {
      const untaxed = caseDetail({
        origin: "NATIVE",
        customerPhone: "0912345678",
        services: [caseLine({ id: "a", taxRate: null })],
        quoteDetail: quoteDetail({ wantsInvoice: true }),
      });
      return renderHook(() =>
        useGarageCaseEntryEdit({
          caseId: "case-1",
          record: untaxed,
          onStart: vi.fn(),
        }),
      );
    };

    it("sửa báo giá thì chặn lưu; áp thuế cùng báo giá trong một lần thì lưu được, dòng mới lấy mức đó", async () => {
      const { result } = setupUntaxed();
      const entry = () => result.current.entry!;
      act(() =>
        entry().onQuoteChange({ ...entry().draft.quote, brokerName: "Bình" }),
      );
      await act(async () => result.current.onSave());
      expect(mocks.saveEntry).not.toHaveBeenCalled();
      expect(entry().errors?.taxLines).toEqual(["a"]);

      act(() =>
        entry().onQuoteAndLinesChange(
          { ...entry().draft.quote, brokerName: "An" },
          entry().draft.lines.map((l) => ({ ...l, taxRate: 8 })),
        ),
      );
      act(() => entry().onAddLine());
      expect(entry().draft.lines.map((l) => l.taxRate)).toEqual([8, 8]);
      await act(async () => result.current.onSave());
      expect(mocks.saveEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          quote: { brokerName: "An" },
          changedLines: [
            expect.objectContaining({
              payload: expect.objectContaining({ taxRate: 8 }),
            }),
          ],
          addedLines: [],
        }),
      );
    });

    it("chỉ sửa đầu phiếu thì vẫn lưu được", async () => {
      const { result } = setupUntaxed();
      const entry = () => result.current.entry!;
      act(() =>
        entry().onHeaderChange({ ...entry().draft.header, diagnosis: "Kèn" }),
      );
      await act(async () => result.current.onSave());
      expect(mocks.saveEntry).toHaveBeenCalled();
    });
  });

  it("save() trả true khi lưu xong; chưa đổi, có ô sai hoặc lưu lỗi thì false", async () => {
    const { result } = setup();
    const save = async () => {
      let ok: boolean | undefined;
      await act(async () => {
        ok = await result.current.save();
      });
      return ok;
    };
    const setPlate = (licensePlate: string) =>
      act(() =>
        result.current.entry?.onHeaderChange({
          ...result.current.entry.draft.header,
          licensePlate,
        }),
      );
    expect(await save()).toBe(false);
    setPlate("");
    expect(await save()).toBe(false);
    setPlate("51A-999.99");
    mocks.saveEntry.mockRejectedValueOnce(new Error("mất mạng"));
    expect(await save()).toBe(false);
    expect(await save()).toBe(true);
  });

  it("lỗi ở bước dòng, chỉ sửa dòng cũ: giữ giá vốn vừa nhập để lưu lại", async () => {
    mocks.saveEntry.mockRejectedValueOnce(
      new CaseEntrySaveError(GarageCaseEntrySaveStep.LINES, new Error("x")),
    );
    const { result } = setup();
    act(() =>
      result.current.entry?.onLinesChange(
        result.current.entry.draft.lines.map((line) => ({
          ...line,
          unitCost: 90_000,
        })),
      ),
    );
    await act(async () => result.current.onSave());
    expect(result.current.entry?.draft.lines[0].unitCost).toBe(90_000);
  });

  it("lỗi ở bước dòng khi có dòng mới: giữ phiên, bảng về dòng đang lưu", async () => {
    mocks.saveEntry.mockRejectedValue(
      new CaseEntrySaveError(GarageCaseEntrySaveStep.LINES, new Error("x")),
    );
    const { result } = setup();
    act(() =>
      result.current.entry?.onLinesChange(
        result.current.entry.draft.lines.flatMap((line, index) =>
          index ? [line] : [line, { ...line, key: "new", lineId: null }],
        ),
      ),
    );
    await act(async () => result.current.onSave());
    expect(mocks.config.onCancel).not.toHaveBeenCalled();
    expect(result.current.entry?.draft.lines).toHaveLength(2);
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });

  it("cấu hình đổi một mình cũng dirty và đi chung một lần lưu", async () => {
    mocks.config.payload = { internalNotes: "x" };
    const { result } = setup();
    expect(result.current.dirty).toBe(true);
    await act(async () => result.current.onSave());
    expect(mocks.saveEntry).toHaveBeenCalledWith(
      expect.objectContaining({ config: { internalNotes: "x" } }),
    );
  });

  it("không sửa và có quyền thì về KGara được; thoát phiên thì bỏ bản nháp", async () => {
    mocks.config.editing = false;
    const { result } = setup();
    expect(result.current.entry).toBeUndefined();
    await act(() => result.current.onRevert!({ lineId: "a" }));
    expect(mocks.revert).toHaveBeenCalledWith({ lineId: "a" });

    mocks.config.onStart = undefined;
    const noPermission = setup();
    expect(noPermission.result.current.onRevert).toBeUndefined();
  });
});
