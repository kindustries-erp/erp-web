import React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { V2Fx570CalculatorPanel } from "@/v2/shared/components/organisms/v2-fx570-calculator";
import { useV2FloatingCalculatorStore } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { FX570_MINI_VIEW_INSTANCE_ID } from "@/v2/shared/utils/fx570Launcher";
import { V2NumberInput } from "./V2NumberInput";

const box = () => screen.getByRole("textbox");

describe("V2NumberInput", () => {
  it("shows a formatted value when not focused", () => {
    render(<V2NumberInput value={1234567} onValueChange={vi.fn()} />);
    expect(box()).toHaveValue("1.234.567");
  });

  it("shows an editable value while focused", () => {
    render(
      <V2NumberInput value={1250.5} decimals={2} onValueChange={vi.fn()} />,
    );
    fireEvent.focus(box());
    expect(box()).toHaveValue("1250,5");
  });

  it("reports parsed numbers while typing", () => {
    const onValueChange = vi.fn();
    render(
      <V2NumberInput value={null} decimals={2} onValueChange={onValueChange} />,
    );
    fireEvent.focus(box());
    fireEvent.change(box(), { target: { value: "12,5" } });
    expect(onValueChange).toHaveBeenLastCalledWith(12.5);
    fireEvent.change(box(), { target: { value: "" } });
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("clamps to max on blur", () => {
    const onValueChange = vi.fn();
    render(
      <V2NumberInput value={null} max={100} onValueChange={onValueChange} />,
    );
    fireEvent.focus(box());
    fireEvent.change(box(), { target: { value: "250" } });
    fireEvent.blur(box());
    expect(onValueChange).toHaveBeenLastCalledWith(100);
  });

  it("uses a decimal keyboard only when decimals are allowed", () => {
    const { rerender } = render(
      <V2NumberInput value={null} onValueChange={vi.fn()} />,
    );
    expect(box()).toHaveAttribute("inputmode", "numeric");
    rerender(
      <V2NumberInput value={null} decimals={2} onValueChange={vi.fn()} />,
    );
    expect(box()).toHaveAttribute("inputmode", "decimal");
  });

  it("applies default compact height h-8 text-sm and custom size", () => {
    const { rerender } = render(
      <V2NumberInput value={1000} onValueChange={vi.fn()} />,
    );
    expect(box().className).toContain("h-8");
    expect(box().className).toContain("text-sm");

    rerender(<V2NumberInput value={1000} size="lg" onValueChange={vi.fn()} />);
    expect(box().className).toContain("h-10");
  });

  it("hides calculator button when disabled, inactive, readOnly, or showCalculator={false}", () => {
    const { rerender } = render(
      <V2NumberInput value={100} onValueChange={vi.fn()} />,
    );
    expect(screen.getByTestId("v2-number-calc-btn")).toBeInTheDocument();

    rerender(<V2NumberInput value={100} onValueChange={vi.fn()} disabled />);
    expect(screen.queryByTestId("v2-number-calc-btn")).not.toBeInTheDocument();

    rerender(<V2NumberInput value={100} onValueChange={vi.fn()} inactive />);
    expect(screen.queryByTestId("v2-number-calc-btn")).not.toBeInTheDocument();

    rerender(<V2NumberInput value={100} onValueChange={vi.fn()} readOnly />);
    expect(screen.queryByTestId("v2-number-calc-btn")).not.toBeInTheDocument();

    rerender(
      <V2NumberInput
        value={100}
        onValueChange={vi.fn()}
        showCalculator={false}
      />,
    );
    expect(screen.queryByTestId("v2-number-calc-btn")).not.toBeInTheDocument();
  });

  it("opens fx-570ES from V2NumberInput, computes result, and inserts rounded/clamped value back", () => {
    act(() => {
      useV2LocaleStore.getState().setLocale("en");
      useV2MiniViewStore.getState().resetMiniViews();
      useV2FloatingCalculatorStore.getState().resetStore();
    });

    const Harness = () => {
      const [val, setVal] = React.useState<number | null>(1000);
      const calcOpen = Boolean(
        useV2MiniViewStore((s) => s.entries[FX570_MINI_VIEW_INSTANCE_ID]),
      );
      return (
        <>
          <V2NumberInput
            aria-label="Đơn giá"
            decimals={2}
            min={0}
            max={500000}
            value={val}
            onValueChange={setVal}
          />
          {calcOpen && <V2Fx570CalculatorPanel />}
        </>
      );
    };

    const { unmount } = render(<Harness />);
    fireEvent.click(screen.getByTestId("v2-number-calc-btn"));

    const calcInput = screen.getByTestId(
      "fx570-expression-input",
    ) as HTMLTextAreaElement;
    expect(calcInput.value).toBe("1,000");

    const targetBox = screen.getByLabelText("Đơn giá");

    // 10 / 3 = 3.3333... -> rounded to 2 decimals = 3.33
    fireEvent.change(calcInput, {
      target: { value: "10 / 3", selectionStart: 6 },
    });
    fireEvent.click(screen.getByTestId("fx570-insert-to-target-btn"));
    expect(targetBox).toHaveValue("3,33");

    // Clamps to max=500000 when result exceeds upper bound
    fireEvent.change(calcInput, {
      target: { value: "999999", selectionStart: 6 },
    });
    fireEvent.click(screen.getByTestId("fx570-insert-to-target-btn"));
    expect(targetBox).toHaveValue("500.000");

    // Clears activeTarget on unmount
    unmount();
    expect(useV2FloatingCalculatorStore.getState().activeTarget).toBeNull();
  });

  it("links the field on Alt+C, inserts on Ctrl+Enter and returns focus with the new value", async () => {
    act(() => {
      useV2LocaleStore.getState().setLocale("vi");
      useV2MiniViewStore.getState().resetMiniViews();
      useV2FloatingCalculatorStore.getState().resetStore();
    });
    const onKeyDown = vi.fn();
    const Harness = () => {
      const [val, setVal] = React.useState<number | null>(1000000);
      const calcOpen = Boolean(
        useV2MiniViewStore((s) => s.entries[FX570_MINI_VIEW_INSTANCE_ID]),
      );
      return (
        <>
          <V2NumberInput
            aria-label="Đơn giá"
            value={val}
            onValueChange={setVal}
            onKeyDown={onKeyDown}
          />
          {calcOpen && <V2Fx570CalculatorPanel />}
        </>
      );
    };
    render(<Harness />);
    const field = screen.getByLabelText("Đơn giá");
    act(() => field.focus());
    fireEvent.keyDown(field, { key: "Tab" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(fireEvent.keyDown(field, { code: "KeyC", altKey: true })).toBe(
      false,
    );
    expect(onKeyDown).toHaveBeenCalledTimes(1);

    const calc = screen.getByTestId<HTMLTextAreaElement>(
      "fx570-expression-input",
    );
    expect(calc.value).toBe("1.000.000");
    act(() => calc.focus());
    fireEvent.change(calc, { target: { value: "1.000.000 + 10%" } });
    fireEvent.keyDown(calc, { key: "Enter", ctrlKey: true });
    // Con trỏ vào trước, ô đổi sang dạng đang gõ ở lượt render sau
    await waitFor(() => {
      expect(field).toHaveFocus();
      expect(field).toHaveValue("1100000");
    });
  });

  it("stays linked and regains focus when V2Modal remounts its content around the calculator", async () => {
    act(() => {
      useV2LocaleStore.getState().setLocale("vi");
      useV2MiniViewStore.getState().resetMiniViews();
      useV2FloatingCalculatorStore.getState().resetStore();
    });
    const Harness = () => {
      const [val, setVal] = React.useState<number | null>(5000);
      return (
        <V2Modal open onOpenChange={vi.fn()} title="Modal">
          <input aria-label="Ô đầu" />
          <V2NumberInput
            aria-label="Đơn giá"
            value={val}
            onValueChange={setVal}
          />
        </V2Modal>
      );
    };
    render(
      <React.StrictMode>
        <Harness />
      </React.StrictMode>,
    );
    const field = () => screen.getByLabelText("Đơn giá");
    act(() => field().focus());
    fireEvent.keyDown(field(), { code: "KeyC", altKey: true });

    const store = useV2FloatingCalculatorStore;
    await waitFor(() => expect(store.getState().activeTarget).not.toBeNull());
    act(() => {
      store.getState().setExpression("5000 × 2");
      store.getState().applyResultToTarget("vi");
    });
    await waitFor(() =>
      expect(field()).toHaveValue(
        document.activeElement === field() ? "10000" : "10.000",
      ),
    );

    act(() => field().focus());
    act(() =>
      useV2MiniViewStore
        .getState()
        .minimizeMiniView(FX570_MINI_VIEW_INSTANCE_ID),
    );
    await waitFor(() => expect(field()).toHaveFocus());
    expect(store.getState().activeTarget).not.toBeNull();
  });
});
