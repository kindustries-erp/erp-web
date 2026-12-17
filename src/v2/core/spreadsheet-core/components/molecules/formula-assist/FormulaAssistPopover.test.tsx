import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FORMULA_CATALOG } from "../../../model";
import { FormulaAssistPopover } from "./FormulaAssistPopover";

describe("FormulaAssistPopover", () => {
  it("selects a function on mousedown without stealing focus", () => {
    const onSelect = vi.fn();
    render(
      <FormulaAssistPopover
        context={{
          kind: "autocomplete",
          prefix: "SU",
          matches: [FORMULA_CATALOG.SUM, FORMULA_CATALOG.SUMIF],
        }}
        selectedIndex={1}
        onSelectFunction={onSelect}
      />,
    );

    const option = document.querySelector(
      '[data-formula-option="SUMIF"]',
    ) as HTMLElement;
    expect(option.tagName).toBe("BUTTON");
    const event = fireEvent.mouseDown(option);

    expect(event).toBe(false); // preventDefault đã chạy, input giữ focus
    expect(onSelect).toHaveBeenCalledWith("SUMIF");
  });

  it("renders the signature and highlights the current parameter", () => {
    render(
      <FormulaAssistPopover
        context={{ kind: "signature", fn: FORMULA_CATALOG.IF, paramIndex: 1 }}
        selectedIndex={0}
        onSelectFunction={() => {}}
      />,
    );

    expect(screen.getByText(FORMULA_CATALOG.IF.signature)).toBeInTheDocument();
    expect(screen.getByText(FORMULA_CATALOG.IF.example)).toBeInTheDocument();
    expect(
      screen.getByText(`#2 ${FORMULA_CATALOG.IF.params[1].name}`),
    ).toBeInTheDocument();
  });
});
