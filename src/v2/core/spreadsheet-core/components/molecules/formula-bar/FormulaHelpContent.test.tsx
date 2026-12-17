import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormulaHelpContent } from "./FormulaHelpContent";

describe("FormulaHelpContent", () => {
  it("liệt kê hàm theo nhóm có nhãn nhóm đã dịch", () => {
    render(<FormulaHelpContent />);
    expect(screen.getByText("Hàm theo nhóm")).toBeInTheDocument();
    const lookup = document.querySelector('[data-formula-category="lookup"]');
    expect(lookup?.textContent).toContain("Tra cứu");
    expect(lookup?.textContent).toContain("VLOOKUP");
    expect(
      document.querySelector('[data-formula-category="date"]')?.textContent,
    ).toContain("EOMONTH");
  });
});
