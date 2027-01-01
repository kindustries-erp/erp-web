import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormulaBarFrame } from "./FormulaBarFrame";

describe("FormulaBarFrame", () => {
  it("hiện địa chỉ, ô nhập và phần cuối", () => {
    render(
      <FormulaBarFrame selectionRef="C5:D8" end={<span>trợ giúp</span>}>
        <input aria-label="Nội dung ô" />
      </FormulaBarFrame>,
    );
    expect(screen.getByText("C5:D8")).toBeInTheDocument();
    expect(screen.getByLabelText("Nội dung ô")).toBeInTheDocument();
    expect(screen.getByText("trợ giúp")).toBeInTheDocument();
  });
});
