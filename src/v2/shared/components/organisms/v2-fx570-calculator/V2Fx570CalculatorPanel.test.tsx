import { act, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2FloatingCalculatorStore } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { V2Fx570CalculatorPanel } from "./V2Fx570CalculatorPanel";

describe("V2Fx570CalculatorPanel", () => {
  beforeEach(() => {
    localStorage.clear();
    act(() => {
      useV2LocaleStore.getState().setLocale("en");
      useV2FloatingCalculatorStore.getState().resetStore();
    });
  });

  it("auto-focuses expression input on mount and formats thousand/decimal numbers", () => {
    vi.useFakeTimers();
    render(<V2Fx570CalculatorPanel />);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    const input = screen.getByTestId(
      "fx570-expression-input",
    ) as HTMLTextAreaElement;
    expect(document.activeElement).toBe(input);

    fireEvent.change(input, {
      target: { value: "10000*1.08", selectionStart: 10 },
    });
    expect(input.value).toBe("10,000*1.08");
    expect(screen.getByTestId("fx570-result-display")).toHaveTextContent(
      "≈ 10,800",
    );
    vi.useRealTimers();
  });

  it("evaluates expressions via keypad, toggles right-wing log, and supports SHIFT functions", () => {
    render(<V2Fx570CalculatorPanel />);

    // Right-wing log is collapsed by default for spacious LCD & keypad
    expect(
      screen.queryByTestId("fx570-right-history-wing"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("fx570-key-2"));
    fireEvent.click(screen.getByTestId("fx570-key-add"));
    fireEvent.click(screen.getByTestId("fx570-key-3"));
    expect(screen.getByTestId("fx570-result-display")).toHaveTextContent("≈ 5");

    fireEvent.click(screen.getByTestId("fx570-key-eq"));
    expect(screen.getByTestId("fx570-result-display")).toHaveTextContent("5");

    // Open right-wing history panel
    fireEvent.click(screen.getByTestId("fx570-toggle-history-btn"));
    expect(screen.getByTestId("fx570-right-history-wing")).toBeInTheDocument();
    expect(screen.getByTestId("fx570-log-row-1")).toHaveTextContent("2 + 3");
    expect(screen.getByTestId("fx570-log-row-1")).toHaveTextContent("= 5");

    // Test SHIFT + sin = sin⁻¹(0.5) = 30 in DEG mode
    fireEvent.click(screen.getByTestId("fx570-key-shift"));
    fireEvent.click(screen.getByTestId("fx570-key-sin"));
    fireEvent.click(screen.getByTestId("fx570-key-0"));
    fireEvent.click(screen.getByTestId("fx570-key-dot"));
    fireEvent.click(screen.getByTestId("fx570-key-5"));
    fireEvent.click(screen.getByTestId("fx570-key-eq"));

    expect(screen.getByTestId("fx570-result-display")).toHaveTextContent("30");
    expect(screen.getByTestId("fx570-log-row-2")).toHaveTextContent(
      "sin⁻¹(0.5)",
    );
  });

  it("inherits previous log result and reloads expression for recalculation", () => {
    render(<V2Fx570CalculatorPanel />);
    fireEvent.click(screen.getByTestId("fx570-toggle-history-btn"));

    const input = screen.getByTestId(
      "fx570-expression-input",
    ) as HTMLTextAreaElement;

    fireEvent.change(input, {
      target: { value: "100 * 2", selectionStart: 7 },
    });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByTestId("fx570-log-row-1")).toHaveTextContent("= 200");

    fireEvent.change(input, { target: { value: "50 + ", selectionStart: 5 } });
    fireEvent.click(screen.getByText("= 200"));
    expect(input.value).toBe("50 + 200");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByTestId("fx570-log-row-2")).toHaveTextContent("= 250");

    fireEvent.click(screen.getByText("100 * 2"));
    expect(input.value).toBe("100 * 2");
  });

  it("toggles keypad visibility to maximize space", () => {
    render(<V2Fx570CalculatorPanel />);
    expect(screen.getByTestId("fx570-keypad")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Hide keypad"));
    expect(screen.queryByTestId("fx570-keypad")).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Show keypad"));
    expect(screen.getByTestId("fx570-keypad")).toBeInTheDocument();
  });

  it("displays activeTarget bar and inserts evaluated or logged result back into target field", () => {
    const inserted: number[] = [];
    act(() => {
      useV2FloatingCalculatorStore.getState().setActiveTarget({
        id: "amount-field",
        label: "Số tiền",
        onInsert: (val) => inserted.push(val),
      });
    });

    render(<V2Fx570CalculatorPanel />);
    expect(screen.getByTestId("fx570-target-bar")).toHaveTextContent("Số tiền");

    const input = screen.getByTestId(
      "fx570-expression-input",
    ) as HTMLTextAreaElement;
    fireEvent.change(input, {
      target: { value: "50000 * 3", selectionStart: 9 },
    });
    fireEvent.click(screen.getByTestId("fx570-insert-to-target-btn"));
    expect(inserted).toEqual([150000]);

    // Ctrl+Enter inserts current expression directly
    fireEvent.change(input, {
      target: { value: "200 + 50", selectionStart: 8 },
    });
    fireEvent.keyDown(input, { key: "Enter", ctrlKey: true });
    expect(inserted).toEqual([150000, 250]);

    // Insert from Tape Log row #1
    fireEvent.click(screen.getByLabelText("Expand history on right"));
    fireEvent.click(screen.getByTestId("fx570-log-insert-1"));
    expect(inserted).toEqual([150000, 250, 150000]);

    // Clear target removes the target bar
    fireEvent.click(screen.getByTestId("fx570-clear-target-btn"));
    expect(screen.queryByTestId("fx570-target-bar")).not.toBeInTheDocument();
  });
});
