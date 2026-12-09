import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FORMULA_CATALOG } from "../../../model";
import { FormulaAssistFloating } from "./FormulaAssistFloating";

const autocomplete = {
  kind: "autocomplete" as const,
  prefix: "SU",
  matches: [FORMULA_CATALOG.SUM, FORMULA_CATALOG.SUMIF],
};

describe("FormulaAssistFloating", () => {
  it("render gợi ý qua portal, ra ngoài khung overflow-hidden, input giữ focus", () => {
    const { getByTestId } = render(
      <div data-testid="clip" className="overflow-hidden">
        <FormulaAssistFloating
          context={autocomplete}
          selectedIndex={0}
          onSelectFunction={() => {}}
        >
          <input data-testid="editor" autoFocus />
        </FormulaAssistFloating>
      </div>,
    );
    const option = document.querySelector('[data-formula-option="SUMIF"]');
    expect(option).not.toBeNull();
    expect(getByTestId("clip").contains(option)).toBe(false);
    expect(option!.closest("[data-formula-assist]")).not.toBeNull();
    expect(document.activeElement).toBe(getByTestId("editor"));
  });

  it("không có ngữ cảnh thì không render gợi ý", () => {
    render(
      <FormulaAssistFloating
        context={null}
        selectedIndex={0}
        onSelectFunction={() => {}}
      >
        <input />
      </FormulaAssistFloating>,
    );
    expect(document.querySelector("[data-formula-assist]")).toBeNull();
  });
});
