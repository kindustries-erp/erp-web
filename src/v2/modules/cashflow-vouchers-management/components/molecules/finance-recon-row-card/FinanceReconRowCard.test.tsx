import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "../../../financeReconciliation.locale";
import {
  buildFinanceRecon,
  indexFinanceRecon,
} from "../../../domain/financeReconModel.rule";
import { financeReconRows } from "../../../domain/financeReconSheet.rule";
import { financeReconFixture as view } from "../../../testing/financeRecon.fixture";
import { FinanceReconRowCard } from "./FinanceReconRowCard";

const model = buildFinanceRecon(view, indexFinanceRecon(view), []);
const k = (key: string, vars?: Record<string, unknown>) =>
  vars ? `${key} ${Object.values(vars).join("|")}` : key;
const show = (sheet: "statement" | "invoice", id: string) =>
  render(
    <FinanceReconRowCard
      model={model}
      k={k}
      record={
        financeReconRows({ model, extra: new Set(), k }, sheet).find(
          (r) => r.id === `${sheet}:${id}`,
        )!
      }
    />,
  );

describe("FinanceReconRowCard", () => {
  it("dòng tiền: số còn lại, hóa đơn đang cấn", () => {
    show("statement", "s2");
    expect(screen.getByText("2.500.000")).toBeInTheDocument();
    expect(screen.getByText("C26T-i3")).toBeInTheDocument();
  });

  it("dòng tiền có gợi ý: ghi lý do", () => {
    show("statement", "s1");
    expect(
      screen.getByText("page.suggestionHint 3.000.000|page.reasons.PARTNER"),
    ).toBeInTheDocument();
  });

  it("hóa đơn: phần đã cấn nơi khác", () => {
    show("invoice", "i3");
    expect(screen.getByText("1.000.000")).toBeInTheDocument();
    expect(screen.getByText("BNK-s2")).toBeInTheDocument();
  });
});
