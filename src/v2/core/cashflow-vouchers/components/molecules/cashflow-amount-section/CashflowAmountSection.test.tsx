import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CashflowAmountSection } from "./CashflowAmountSection";

it("hiện từng con số kèm nhãn, số 0 vẫn hiện", () => {
  render(
    <CashflowAmountSection
      figures={[
        { key: "used", label: "Đã trừ", value: 3_000_000 },
        { key: "rest", label: "Còn lại", value: 0 },
      ]}
    />,
  );
  const box = screen.getByTestId("cashflow-amounts");
  expect(box).toHaveTextContent(/Đã trừ3[.,]000[.,]000/);
  expect(box).toHaveTextContent(/Còn lại0/);
});
