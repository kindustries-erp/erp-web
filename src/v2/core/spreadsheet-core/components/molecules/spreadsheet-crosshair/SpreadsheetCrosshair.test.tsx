import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useSpreadsheetCrosshairStore } from "../../../stores/useSpreadsheetCrosshairStore";
import { SpreadsheetCrosshair, SpreadsheetCrosshairToggle } from ".";

const setup = () =>
  render(
    <div>
      <SpreadsheetCrosshairToggle />
      <SpreadsheetCrosshair row="tr.r1" col=".c2" cell="td" />
    </div>,
  );
const css = () => document.querySelector("style[data-crosshair]")?.textContent;

describe("SpreadsheetCrosshair", () => {
  beforeEach(() => {
    localStorage.clear();
    useSpreadsheetCrosshairStore.setState({ enabled: true });
  });

  it("mặc định bật, tô hàng và cột, chừa ô đang đứng, không áp dụng khi in", () => {
    setup();
    expect(css()).toContain("@media screen");
    expect(css()).toContain("tr.r1 td:not(.c2)");
    expect(css()).toContain("tr:not(tr.r1) td.c2");
  });

  it("bấm nút thì tắt và nhớ trên máy", () => {
    setup();
    const button = screen.getByRole("button", { name: "Tô sáng hàng, cột" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button);
    expect(css()).toBeUndefined();
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(localStorage.getItem("v2.spreadsheet.crosshair")).toContain(
      '"enabled":false',
    );
  });
});
