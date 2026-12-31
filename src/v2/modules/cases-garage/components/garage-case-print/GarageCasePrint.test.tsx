import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import {
  createGarageCaseEntryDraft,
  GarageCaseLineSet,
  GarageCasePrintKind,
  type GarageCaseInvoiceLine,
} from "@/v2/core/cases-garage";
import { printCase } from "@/v2/core/cases-garage/components/garage-case-print/mocks/garageCasePrint.fixture";
import { GarageCasePrintFrame } from "./GarageCasePrintFrame";
import { useGarageCasePrint } from "./useGarageCasePrint";

const handlePrint = vi.fn();
vi.mock("react-to-print", () => ({
  useReactToPrint: () => handlePrint,
}));

const exportRepairQuote = vi.hoisted(() =>
  vi.fn(
    (): Promise<{ blob: Blob; fileName: string | null }> =>
      Promise.resolve({ blob: new Blob(["xlsx"]), fileName: null }),
  ),
);
const exportInsuranceSettlement = vi.hoisted(() =>
  vi.fn(() => Promise.resolve({ blob: new Blob(["xlsx"]), fileName: null })),
);
vi.mock("../../api/casesApi", () => ({
  casesApi: { exportRepairQuote, exportInsuranceSettlement },
}));
const listInvoiceLines = vi.hoisted(() => vi.fn());
vi.mock("../../api/caseInvoiceLinesApi", () => ({
  caseInvoiceLinesApi: { list: listInvoiceLines },
}));
const showToast = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: { getState: () => ({ showToast }) },
}));
const saveBlob = vi.hoisted(() => vi.fn());
vi.mock("@/v2/core/export-jobs", () => ({ saveBlob }));

describe("useGarageCasePrint", () => {
  beforeEach(() => handlePrint.mockClear());

  it("chưa chọn thì không in; mỗi lần bấm in đúng một lần, kể cả cùng loại", () => {
    const { result } = renderHook(() => useGarageCasePrint(printCase()));
    expect(handlePrint).not.toHaveBeenCalled();
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE));
    expect(handlePrint).toHaveBeenCalledTimes(1);
    expect(result.current.kind).toBe(GarageCasePrintKind.REPAIR_QUOTE);
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE));
    expect(handlePrint).toHaveBeenCalledTimes(2);
    act(() => result.current.print(GarageCasePrintKind.EXPECTED_PROFIT));
    expect(handlePrint).toHaveBeenCalledTimes(3);
    expect(result.current.kind).toBe(GarageCasePrintKind.EXPECTED_PROFIT);
  });
});

describe("useGarageCasePrint xuất Excel", () => {
  beforeEach(() => {
    handlePrint.mockClear();
    exportRepairQuote.mockClear();
    saveBlob.mockClear();
  });

  it("loại Excel gọi API theo phiếu đã lưu và tải file, không mở hộp thoại in", async () => {
    const saved = printCase();
    const { result } = renderHook(() => useGarageCasePrint(saved));
    await act(async () =>
      result.current.print(GarageCasePrintKind.REPAIR_QUOTE_EXCEL),
    );
    expect(handlePrint).not.toHaveBeenCalled();
    expect(result.current.kind).toBeNull();
    expect(exportRepairQuote).toHaveBeenCalledWith(saved.id, {
      lineSet: undefined,
    });
    expect(saveBlob).toHaveBeenCalledWith(
      expect.any(Blob),
      `BaoGiaSuaChua_${saved.caseCode}.xlsx`,
    );
    const other = { ...saved, id: "case-khac" };
    await act(async () =>
      result.current.print(GarageCasePrintKind.REPAIR_QUOTE_EXCEL, other),
    );
    expect(exportRepairQuote).toHaveBeenLastCalledWith("case-khac", {
      lineSet: undefined,
    });
  });
});

describe("useGarageCasePrint với bản nháp", () => {
  it("có bản nháp thì phiếu in lấy theo nháp (chưa lưu)", () => {
    const saved = printCase();
    const draft = createGarageCaseEntryDraft(saved);
    draft.header.licensePlate = "51K-999.99";
    const { result } = renderHook(() => useGarageCasePrint(saved, draft));
    expect(result.current.record?.licensePlate).toBe("51K-999.99");
    const { result: plain } = renderHook(() => useGarageCasePrint(saved));
    expect(plain.current.record).toBe(saved);
  });
});

describe("GarageCasePrintFrame", () => {
  const printer = (kind: GarageCasePrintKind | null) => ({
    printRef: { current: null },
    kind,
    print: vi.fn(),
    record: printCase(),
    invoiceLines: undefined,
    lineSetChoice: {
      choice: null,
      loading: false,
      choose: vi.fn(),
      cancel: vi.fn(),
    },
  });

  it("chưa chọn loại thì không dựng gì", () => {
    render(<GarageCasePrintFrame printer={printer(null)} />);
    expect(screen.queryByTestId("garage-case-print-frame")).toBeNull();
  });

  it("chưa in thì mount sẵn đầu công ty (ẩn) để logo tải xong trước lần in đầu", () => {
    const printer = renderHook(() => useGarageCasePrint(printCase())).result
      .current;
    render(
      <GarageCasePrintFrame
        printer={printer}
        PrintHeader={() => <p>dau-cong-ty</p>}
      />,
    );
    expect(screen.getByText("dau-cong-ty")).not.toBeVisible();
    expect(screen.queryByTestId("garage-case-print-frame")).toBeNull();
  });

  it("dựng đúng bản in theo loại, kèm đầu công ty", () => {
    const { rerender } = render(
      <GarageCasePrintFrame
        printer={printer(GarageCasePrintKind.REPAIR_QUOTE)}
        PrintHeader={() => <p>dau-cong-ty</p>}
      />,
    );
    expect(screen.getByTestId("garage-repair-quote-print-sheet")).toBeTruthy();
    expect(screen.getByText("dau-cong-ty")).toBeTruthy();
    rerender(
      <GarageCasePrintFrame
        printer={printer(GarageCasePrintKind.EXPECTED_PROFIT)}
      />,
    );
    expect(
      screen.getByTestId("garage-expected-profit-print-sheet"),
    ).toBeTruthy();
  });
});

const invoiceLine = (
  patch: Partial<GarageCaseInvoiceLine> = {},
): GarageCaseInvoiceLine => ({
  id: "inv-1",
  lineNumber: 1,
  description: null,
  productCode: "HD01",
  productName: "Bảo dưỡng tổng quát",
  productTypeCode: "DV",
  unitName: "Lần",
  quantity: 1,
  unitPrice: 1_000_000,
  lineDiscountAmount: null,
  taxRate: 10,
  amountBeforeTax: 1_000_000,
  amountWithTax: 1_100_000,
  sourceLineId: null,
  ...patch,
});

describe("useGarageCasePrint khi phiếu bật hạng mục hóa đơn riêng", () => {
  const separate = () => ({ ...printCase(), separateInvoiceLines: true });

  beforeEach(() => {
    handlePrint.mockClear();
    exportRepairQuote.mockClear();
    saveBlob.mockClear();
    listInvoiceLines.mockReset();
    showToast.mockClear();
  });

  it("báo giá A4 và Excel phải chọn bộ dòng trước; Lợi nhuận dự kiến in luôn", () => {
    const saved = separate();
    const { result } = renderHook(() => useGarageCasePrint(saved));
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE));
    expect(handlePrint).not.toHaveBeenCalled();
    expect(result.current.lineSetChoice.choice?.kind).toBe(
      GarageCasePrintKind.REPAIR_QUOTE,
    );
    act(() => result.current.lineSetChoice.cancel());
    expect(result.current.lineSetChoice.choice).toBeNull();
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE_EXCEL));
    expect(exportRepairQuote).not.toHaveBeenCalled();
    expect(result.current.lineSetChoice.choice?.kind).toBe(
      GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
    );
    act(() => result.current.print(GarageCasePrintKind.EXPECTED_PROFIT));
    expect(handlePrint).toHaveBeenCalledTimes(1);
  });

  it("Excel gửi lineSet và ưu tiên tên file từ Content-Disposition", async () => {
    exportRepairQuote.mockResolvedValueOnce({
      blob: new Blob(["x"]),
      fileName: "BaoGiaSuaChua_GR-1_HoaDon.xlsx",
    });
    const saved = separate();
    const { result } = renderHook(() => useGarageCasePrint(saved));
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE_EXCEL));
    await act(async () =>
      result.current.lineSetChoice.choose(GarageCaseLineSet.INVOICE),
    );
    expect(exportRepairQuote).toHaveBeenCalledWith(saved.id, {
      lineSet: GarageCaseLineSet.INVOICE,
    });
    expect(saveBlob).toHaveBeenCalledWith(
      expect.any(Blob),
      "BaoGiaSuaChua_GR-1_HoaDon.xlsx",
    );
    expect(result.current.lineSetChoice.choice).toBeNull();
  });

  it("in theo dịch vụ xuất hóa đơn: tải dòng rồi in kèm dòng", async () => {
    const items = [invoiceLine()];
    listInvoiceLines.mockResolvedValue({
      items,
      summary: { enabled: true, matched: true },
    });
    const saved = separate();
    const { result } = renderHook(() => useGarageCasePrint(saved));
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE));
    await act(async () =>
      result.current.lineSetChoice.choose(GarageCaseLineSet.INVOICE),
    );
    expect(listInvoiceLines).toHaveBeenCalledWith(saved.id);
    expect(handlePrint).toHaveBeenCalledTimes(1);
    expect(result.current.invoiceLines).toEqual(items);
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE));
    act(() => result.current.lineSetChoice.choose(GarageCaseLineSet.ACTUAL));
    expect(handlePrint).toHaveBeenCalledTimes(2);
    expect(result.current.invoiceLines).toBeUndefined();
  });

  it("chưa có dòng hoặc lệch tổng thì báo lỗi, không in", async () => {
    listInvoiceLines.mockResolvedValueOnce({
      items: [],
      summary: { enabled: true, matched: false },
    });
    listInvoiceLines.mockResolvedValueOnce({
      items: [invoiceLine()],
      summary: { enabled: true, matched: false },
    });
    const { result } = renderHook(() => useGarageCasePrint(separate()));
    for (let i = 0; i < 2; i += 1) {
      act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE));
      await act(async () =>
        result.current.lineSetChoice.choose(GarageCaseLineSet.INVOICE),
      );
    }
    expect(handlePrint).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledTimes(2);
  });
});

describe("GarageCasePrintFrame chọn bộ dòng", () => {
  it("có yêu cầu chọn thì hiện hộp chọn và gửi lựa chọn", () => {
    const choose = vi.fn();
    render(
      <GarageCasePrintFrame
        printer={{
          printRef: { current: null },
          kind: null,
          print: vi.fn(),
          record: printCase(),
          invoiceLines: undefined,
          lineSetChoice: {
            choice: {
              kind: GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
              source: printCase(),
            },
            loading: false,
            choose,
            cancel: vi.fn(),
          },
        }}
      />,
    );
    expect(screen.getByTestId("garage-case-line-set-modal")).toBeTruthy();
    fireEvent.click(screen.getByText("Dịch vụ xuất hóa đơn"));
    expect(choose).toHaveBeenCalledWith(GarageCaseLineSet.INVOICE);
  });
});

describe("useGarageCasePrint Quyết toán lệnh", () => {
  beforeEach(() => {
    handlePrint.mockClear();
    showToast.mockClear();
    saveBlob.mockClear();
    exportInsuranceSettlement.mockClear();
  });

  it("Excel quyết toán: tải file, không mở hộp thoại in", async () => {
    const saved = printCase();
    const { result } = renderHook(() => useGarageCasePrint(saved));
    await act(async () =>
      result.current.print(GarageCasePrintKind.INSURANCE_SETTLEMENT_EXCEL),
    );
    expect(handlePrint).not.toHaveBeenCalled();
    expect(exportInsuranceSettlement).toHaveBeenCalledWith(saved.id, {
      lineSet: undefined,
    });
    expect(saveBlob).toHaveBeenCalledWith(
      expect.any(Blob),
      `QuyetToanLenh_${saved.caseCode}.xlsx`,
    );
  });

  it("Excel quyết toán: phiếu có dòng hóa đơn riêng thì chọn bộ dòng trước", async () => {
    const saved = { ...printCase(), separateInvoiceLines: true };
    const { result } = renderHook(() => useGarageCasePrint(saved));
    act(() =>
      result.current.print(GarageCasePrintKind.INSURANCE_SETTLEMENT_EXCEL),
    );
    expect(exportInsuranceSettlement).not.toHaveBeenCalled();
    await act(async () =>
      result.current.lineSetChoice.choose(GarageCaseLineSet.INVOICE),
    );
    expect(exportInsuranceSettlement).toHaveBeenCalledWith(saved.id, {
      lineSet: GarageCaseLineSet.INVOICE,
    });
  });

  it.each([true, false])(
    "in được với xe bảo hiểm = %s, khung in dựng mẫu Quyết toán lệnh",
    (isInsuranceVehicle) => {
      const saved = { ...printCase(), defaultVatRate: 8 };
      saved.quoteDetail = { ...saved.quoteDetail!, isInsuranceVehicle };
      const { result } = renderHook(() => useGarageCasePrint(saved));
      act(() => result.current.print(GarageCasePrintKind.INSURANCE_SETTLEMENT));
      expect(handlePrint).toHaveBeenCalledTimes(1);
      expect(showToast).not.toHaveBeenCalled();
      render(<GarageCasePrintFrame printer={result.current} />);
      expect(
        screen.getByTestId("garage-insurance-settlement-print-sheet"),
      ).toBeTruthy();
    },
  );
});

describe("useGarageCasePrint chưa tải được thuế suất VAT", () => {
  it("phiếu bảo hiểm cần mức mặc định thì báo lỗi, không in; có mức thì in", () => {
    handlePrint.mockClear();
    showToast.mockClear();
    const saved = printCase();
    saved.quoteDetail = { ...saved.quoteDetail!, isInsuranceVehicle: true };
    const { result, rerender } = renderHook(
      ({ rate }: { rate: number | null }) =>
        useGarageCasePrint({ ...saved, defaultVatRate: rate }),
      { initialProps: { rate: null as number | null } },
    );
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE));
    expect(handlePrint).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
    rerender({ rate: 8 });
    act(() => result.current.print(GarageCasePrintKind.REPAIR_QUOTE));
    expect(handlePrint).toHaveBeenCalledTimes(1);
  });
});

describe("useGarageCasePrint Lệnh sửa chữa", () => {
  it("in luôn theo hạng mục thực làm, không hỏi bộ dòng, khung in dựng đúng mẫu", () => {
    handlePrint.mockClear();
    const saved = { ...printCase(), separateInvoiceLines: true };
    const { result } = renderHook(() => useGarageCasePrint(saved));
    act(() => result.current.print(GarageCasePrintKind.REPAIR_ORDER));
    expect(result.current.lineSetChoice.choice).toBeNull();
    expect(handlePrint).toHaveBeenCalledTimes(1);
    render(<GarageCasePrintFrame printer={result.current} />);
    expect(screen.getByTestId("garage-repair-order-print-sheet")).toBeTruthy();
  });
});
