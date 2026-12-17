import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { GarageCashflowCaseOption } from "../../api";
import { useGarageCashflowCaseSplits } from "./GarageCashflowDrawer.splits.hook";

const placeholder: GarageCashflowCaseOption = {
  id: "c0",
  caseCode: "SC-000",
  licensePlate: null,
  customerName: null,
};

const option: GarageCashflowCaseOption = {
  id: "c9",
  caseCode: "SC-009",
  licensePlate: "29B-9",
  customerName: "Khách C",
  revenue: 5000,
  receivableBalance: 2000,
  cost: 3500,
  payableAmount: 3200,
  remainingPayable: 1200,
  customerReceivable: 1000,
  insurerReceivable: 4000,
};

const preset = [{ option: placeholder, amount: 1000 }];

describe("useGarageCashflowCaseSplits", () => {
  it("chọn phiếu DV thì dòng chia nhận đủ số công nợ của option", () => {
    const { result } = renderHook(() =>
      useGarageCashflowCaseSplits(
        undefined,
        false,
        null,
        1000,
        "RECEIPT",
        preset,
      ),
    );
    act(() => result.current.pick(0, option));
    expect(result.current.items[0]).toMatchObject({
      caseId: "c9",
      revenue: 5000,
      balance: 2000,
      cost: 3500,
      payableAmount: 3200,
      remainingPayable: 1200,
      customerReceivable: 1000,
      insurerReceivable: 4000,
    });
  });

  it("phiếu chi không gán còn phải thu (balance) nhưng vẫn giữ chi phí và phải trả", () => {
    const { result } = renderHook(() =>
      useGarageCashflowCaseSplits(
        undefined,
        false,
        null,
        1000,
        "PAYMENT",
        preset,
      ),
    );
    act(() => result.current.pick(0, option));
    expect(result.current.items[0].balance).toBeNull();
    expect(result.current.items[0]).toMatchObject({
      cost: 3500,
      remainingPayable: 1200,
    });
  });
});
