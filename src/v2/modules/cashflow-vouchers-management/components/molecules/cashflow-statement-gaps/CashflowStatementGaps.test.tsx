import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../cashflowManagement.locale";
import type { CashflowStatementGap } from "../../../api/dtos/cashflowImport.dto";
import { CashflowStatementGaps } from "./CashflowStatementGaps";

const gap = (o: Partial<CashflowStatementGap> = {}): CashflowStatementGap => ({
  kind: "BETWEEN",
  fromDate: "2026-09-30",
  toDate: "2026-11-01",
  amount: 30_000_000,
  ...o,
});
const text = () => screen.getByTestId("statement-gaps").textContent ?? "";

describe("CashflowStatementGaps", () => {
  it("không thiếu thì không hiện gì", () => {
    const { container } = render(
      <CashflowStatementGaps title="Thiếu" gaps={[]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("hiện ngày hai bên và số tiền có dấu; không rõ số tiền thì chỉ hiện ngày", () => {
    render(
      <CashflowStatementGaps
        title="Thiếu"
        gaps={[
          gap(),
          gap({
            kind: "WITHIN_DAY",
            fromDate: "2026-11-05",
            toDate: "2026-11-05",
            amount: null,
          }),
        ]}
      />,
    );
    expect(text()).toMatch(/30\/09\/2026.*01\/11\/2026.*\+30.000.000/);
    expect(text()).toContain("05/11/2026");
    expect(text()).not.toContain("null");
    expect(text().match(/lệch/g)).toHaveLength(1);
  });

  it("nhiều khoảng: hiện 3 khoảng mới nhất, bấm để xem hết", () => {
    render(
      <CashflowStatementGaps
        title="Thiếu"
        gaps={["01", "02", "03", "04", "05"].map((m) =>
          gap({ fromDate: `2026-${m}-01`, toDate: `2026-${m}-09`, amount: -5 }),
        )}
      />,
    );
    expect(text()).toContain("01/05/2026");
    expect(text()).not.toContain("01/02/2026");
    fireEvent.click(screen.getByRole("button", { name: /2/ }));
    expect(text()).toContain("01/01/2026");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
