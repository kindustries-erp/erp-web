import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "../../../cashflow-vouchers.locale";
import type { CashflowDuplicateResult } from "../../../domain/types/cashflowVoucher.types";
import {
  CashflowDuplicateModal,
  hasCashflowDuplicates,
} from "./CashflowDuplicateModal";

const item = {
  id: "v9",
  voucherCode: "PT-009",
  voucherType: "RECEIPT",
  amount: 300000,
  transDate: "2026-11-29",
  licensePlate: "51A-1",
  caseCode: null,
  partnerName: null,
};
const none = { items: [], total: 0 };
const result: CashflowDuplicateResult = {
  nearbyDate: { items: [item], total: 1 },
  sameCase: none,
  samePlate: none,
};

describe("CashflowDuplicateModal", () => {
  it("chỉ coi là trùng khi có nhóm có phiếu", () => {
    expect(hasCashflowDuplicates(result)).toBe(true);
    expect(
      hasCashflowDuplicates({
        nearbyDate: none,
        sameCase: none,
        samePlate: none,
      }),
    ).toBe(false);
  });

  it("liệt kê nhóm có phiếu, bấm Vẫn lưu thì gọi lưu", async () => {
    const onSaveAnyway = vi.fn();
    render(
      <CashflowDuplicateModal
        result={result}
        onSaveAnyway={onSaveAnyway}
        onBack={vi.fn()}
      />,
    );
    expect(screen.getByText(/PT-009 · 29\/11\/2026/)).toBeInTheDocument();
    expect(screen.getByText("Cùng số tiền, gần ngày (1)")).toBeInTheDocument();
    expect(screen.queryByText(/Cùng biển số/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Vẫn lưu" }));
    expect(onSaveAnyway).toHaveBeenCalled();
  });
});
