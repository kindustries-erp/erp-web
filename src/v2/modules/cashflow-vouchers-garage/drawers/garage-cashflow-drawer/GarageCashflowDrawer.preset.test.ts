import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { garageCashflowApi, type GarageCashflowCaseOption } from "../../api";
import { useGarageCashflowForm } from "./GarageCashflowDrawer.form.hook";
import type { GarageCashflowDrawerPreset } from "./GarageCashflowDrawer.type";

vi.spyOn(garageCashflowApi, "caseDebtLines").mockResolvedValue([]);
const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(
    QueryClientProvider,
    { client: new QueryClient() },
    children,
  );

const caseOption: GarageCashflowCaseOption = {
  id: "case-1",
  caseCode: "PSC-0001",
  licensePlate: "30A12345",
  customerName: "Khách mẫu A",
  receivableBalance: 7_000_000,
};

const openCreate = (preset?: GarageCashflowDrawerPreset, type = "RECEIPT") =>
  renderHook(
    () =>
      useGarageCashflowForm(
        undefined,
        false,
        null,
        type as "RECEIPT" | "PAYMENT",
        false,
        preset,
      ),
    { wrapper },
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

describe("useGarageCashflowForm preset nhiều phiếu DV", () => {
  const second: GarageCashflowCaseOption = {
    id: "case-2",
    caseCode: "PSC-0002",
    licensePlate: "30A12345",
    customerName: "Khách mẫu A",
    receivableBalance: 3_000_000,
  };

  it("mỗi phiếu DV một dòng chia; cùng xe, cùng khách thì điền biển số và đối tượng", () => {
    const { result } = openCreate({
      cases: [
        { option: caseOption, amount: 7_000_000 },
        { option: second, amount: 3_000_000 },
      ],
      amount: 10_000_000,
    });
    expect(result.current.draft.amount).toBe(10_000_000);
    expect(result.current.draft.licensePlate).toBe("30A12345");
    expect(result.current.draft.partnerName).toBe("Khách mẫu A");
    expect(result.current.splits.items).toEqual([
      expect.objectContaining({ caseId: "case-1", amount: 7_000_000 }),
      expect.objectContaining({ caseId: "case-2", amount: 3_000_000 }),
    ]);
    expect(result.current.dirty).toBe(false);
  });

  it("khác khách, khác xe thì để trống biển số và đối tượng", () => {
    const { result } = openCreate({
      cases: [
        { option: caseOption, amount: 1 },
        {
          option: { ...second, licensePlate: "51F99999", customerName: "B" },
          amount: 2,
        },
      ],
      amount: 3,
    });
    expect(result.current.draft.licensePlate).toBe("");
    expect(result.current.draft.partnerName).toBe("");
    expect(result.current.splits.items).toHaveLength(2);
  });
});
