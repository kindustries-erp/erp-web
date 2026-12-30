import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { DebtDiagnosisNoDebt } from "./DebtDiagnosisNoDebt";

const item = (n: number) => ({
  caseId: `c${n}`,
  caseCode: `PDV-000${n}`,
  licensePlate: "30A12345",
  statusName: "Báo giá",
});

describe("DebtDiagnosisNoDebt", () => {
  it("nhiều phiếu: mỗi phiếu có link, biển số và trạng thái", () => {
    render(
      <DebtDiagnosisNoDebt
        answer={{ type: "NO_DEBT", total: 2, cases: [item(1), item(2)] }}
      />,
    );
    expect(screen.getByText("PDV-0001")).toBeInTheDocument();
    expect(screen.getByText("PDV-0002")).toBeInTheDocument();
    expect(screen.getAllByText("30A12345 · Báo giá")).toHaveLength(2);
  });

  it("một phiếu: trạng thái nằm trong câu trả lời, không lặp lại", () => {
    render(
      <DebtDiagnosisNoDebt
        answer={{ type: "NO_DEBT", total: 1, cases: [item(1)] }}
      />,
    );
    expect(screen.queryByText("30A12345 · Báo giá")).toBeNull();
    expect(screen.getByTestId("debt-diagnosis-no-debt")).toHaveTextContent(
      "Báo giá",
    );
  });
});
