import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { PnlCogsGeneralCommissionRow } from "./PnlCogsGeneralCommissionRow";
import { PnlCogsOjSubRow } from "./PnlCogsOjSubRow";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
}));

const report = (general: number, ojGeneral = 0): any => ({
  revenue: 10_000_000,
  cogsGeneralCommission: general,
  oj: { cogsDirect: 400_000, cogsGeneralCommission: ojGeneral },
});
const inTable = (node: React.ReactNode) =>
  render(
    <table>
      <tbody>{node}</tbody>
    </table>,
  );
const props = { isLoadingPrev: false, isLoadingPrev2: false };

describe("dòng con giá vốn P&L", () => {
  it("HH chung: hiện số kỳ hiện tại, chế độ OJ dùng số OJ", () => {
    inTable(
      <PnlCogsGeneralCommissionRow
        report={report(9_302_000, 1_000_000)}
        isOjOnly={false}
        {...props}
      />,
    );
    expect(screen.getByText(/HH chung/)).toBeInTheDocument();
    expect(screen.getByText(/9.302.000/)).toBeInTheDocument();
  });

  it("HH chung: cả 3 kỳ bằng 0 thì không hiện dòng", () => {
    const { container } = inTable(
      <PnlCogsGeneralCommissionRow report={report(0)} isOjOnly {...props} />,
    );
    expect(container.querySelector("tr")).toBeNull();
  });

  it("OJ: hiện giá vốn trực tiếp của phiếu OJ", () => {
    inTable(<PnlCogsOjSubRow report={report(0)} {...props} />);
    expect(screen.getByText(/Phát sinh liên quan OJ/)).toBeInTheDocument();
    expect(screen.getByText(/400.000/)).toBeInTheDocument();
  });
});
