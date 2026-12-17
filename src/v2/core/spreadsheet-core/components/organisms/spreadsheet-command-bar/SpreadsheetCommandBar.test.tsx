import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SpreadsheetCommandBar } from "./SpreadsheetCommandBar";

describe("SpreadsheetCommandBar", () => {
  it("renders one block with two 44px rows holding every slot", () => {
    render(
      <SpreadsheetCommandBar
        start={<span>title</span>}
        toolbar={<span>tools</span>}
        end={<span>save</span>}
        formula={<span>fx</span>}
      />,
    );

    const bars = document.querySelectorAll('[data-command-bar="true"]');
    expect(bars).toHaveLength(1);
    const main = document.querySelector(
      '[data-command-row="main"]',
    ) as HTMLElement;
    const formula = document.querySelector(
      '[data-command-row="formula"]',
    ) as HTMLElement;
    expect(main.className).toContain("h-11");
    expect(formula.className).toContain("h-11");
    for (const text of ["title", "tools", "save"]) {
      expect(main).toContainElement(screen.getByText(text));
    }
    expect(formula).toContainElement(screen.getByText("fx"));
  });
});
