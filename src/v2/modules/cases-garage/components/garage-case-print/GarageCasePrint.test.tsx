import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, renderHook, screen } from "@testing-library/react";
import {
  createGarageCaseEntryDraft,
  GarageCasePrintKind,
} from "@/v2/core/cases-garage";
import { printCase } from "@/v2/core/cases-garage/components/garage-case-print/mocks/garageCasePrint.fixture";
import { GarageCasePrintFrame } from "./GarageCasePrintFrame";
import { useGarageCasePrint } from "./useGarageCasePrint";

const handlePrint = vi.fn();
vi.mock("react-to-print", () => ({
  useReactToPrint: () => handlePrint,
}));

const exportRepairQuote = vi.hoisted(() =>
  vi.fn(() => Promise.resolve(new Blob(["xlsx"]))),
);
vi.mock("../../api/casesApi", () => ({
  casesApi: { exportRepairQuote },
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
    expect(exportRepairQuote).toHaveBeenCalledWith(saved.id);
    expect(saveBlob).toHaveBeenCalledWith(
      expect.any(Blob),
      `BaoGiaSuaChua_${saved.caseCode}.xlsx`,
    );
    const other = { ...saved, id: "case-khac" };
    await act(async () =>
      result.current.print(GarageCasePrintKind.REPAIR_QUOTE_EXCEL, other),
    );
    expect(exportRepairQuote).toHaveBeenLastCalledWith("case-khac");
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
  });

  it("chưa chọn loại thì không dựng gì", () => {
    render(<GarageCasePrintFrame printer={printer(null)} />);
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
