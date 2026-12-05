import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { GarageCashflowCaseOption } from "../../api";
import { useGarageCashflowForm } from "./GarageCashflowDrawer.form.hook";
import type { GarageCashflowDrawerPreset } from "./GarageCashflowDrawer.type";

const caseOption: GarageCashflowCaseOption = {
  id: "case-1",
  caseCode: "PSC-0001",
  licensePlate: "30A12345",
  customerName: "Khách mẫu A",
  receivableBalance: 7_000_000,
};

const openCreate = (preset?: GarageCashflowDrawerPreset, type = "RECEIPT") =>
  renderHook(() =>
    useGarageCashflowForm(
      undefined,
      false,
      null,
      type as "RECEIPT" | "PAYMENT",
      false,
      preset,
    ),
  );

describe("useGarageCashflowForm preset từ công nợ", () => {
  it("điền biển số, số tiền và đối tượng; dòng chia là phiếu DV đã chọn", () => {
    const { result } = openCreate({
      licensePlate: "30A12345",
      case: caseOption,
      amount: 7_000_000,
    });
    expect(result.current.draft.licensePlate).toBe("30A12345");
    expect(result.current.draft.amount).toBe(7_000_000);
    expect(result.current.draft.partnerName).toBe("Khách mẫu A");
    expect(result.current.splits.items).toEqual([
      expect.objectContaining({
        caseId: "case-1",
        caseCode: "PSC-0001",
        amount: 7_000_000,
      }),
    ]);
    expect(result.current.splits.first?.caseId).toBe("case-1");
  });

  it("chỉ có biển số (gộp theo xe, chưa chọn phiếu DV) thì không có dòng chia", () => {
    const { result } = openCreate({ licensePlate: "30A12345" });
    expect(result.current.draft.licensePlate).toBe("30A12345");
    expect(result.current.draft.partnerName).toBe("");
    expect(result.current.splits.items).toEqual([]);
  });

  it("phiếu chi không điền đối tượng từ phiếu DV", () => {
    const { result } = openCreate({ case: caseOption, amount: 1 }, "PAYMENT");
    expect(result.current.draft.partnerName).toBe("");
    expect(result.current.splits.items).toHaveLength(1);
  });

  it("không có preset thì giữ hành vi cũ", () => {
    const { result } = openCreate(undefined);
    expect(result.current.draft.licensePlate).toBe("");
    expect(result.current.splits.items).toEqual([]);
  });
});
