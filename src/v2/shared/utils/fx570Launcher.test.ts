import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  FX570_SLOTS,
  getFx570Store,
} from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import {
  getFx570InstanceId,
  getFx570MiniViewStatus,
  minimizeFx570Calculator,
  openFx570Calculator,
  openNewFx570Calculator,
  toggleFx570Calculator,
} from "./fx570Launcher";

const entries = () => useV2MiniViewStore.getState().entries;
const status = () => getFx570MiniViewStatus(entries());

describe("fx570Launcher", () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = "";
    useV2MiniViewStore.getState().resetMiniViews();
    FX570_SLOTS.forEach((slot) => getFx570Store(slot).getState().resetStore());
  });

  it("opens up to 3 numbered calculators with independent data, then reuses the latest", () => {
    openFx570Calculator("1 + 1", { title: "FX" });
    openNewFx570Calculator("FX");
    openNewFx570Calculator("FX");
    getFx570Store(2).getState().setExpression("7");

    expect(Object.values(entries()).map((e) => e.title)).toEqual([
      "FX",
      "FX #2",
      "FX #3",
    ]);
    expect(
      FX570_SLOTS.map((s) => getFx570Store(s).getState().expression),
    ).toEqual(["1 + 1", "7", ""]);
    expect(status().canOpenNew).toBe(false);

    expect(openNewFx570Calculator("FX")).toBe(getFx570InstanceId(3));
    expect(status().count).toBe(3);
  });

  it("places a new calculator beside the current one only when it fits", () => {
    vi.stubGlobal("innerWidth", 1000);
    const first = openFx570Calculator();
    const second = openNewFx570Calculator();
    expect(entries()[second]!.x).toBe(
      entries()[first]!.x + entries()[first]!.width + 12,
    );
    const third = openNewFx570Calculator();
    expect(entries()[third]!.x + entries()[third]!.width).toBeLessThan(1000);
    vi.unstubAllGlobals();
  });

  it("footer toggle minimizes every open calculator and restores all of them", () => {
    openFx570Calculator();
    openNewFx570Calculator();
    toggleFx570Calculator();
    expect(status()).toMatchObject({ isMinimized: true, count: 2 });
    toggleFx570Calculator();
    expect(Object.values(entries()).every((e) => !e.isMinimized)).toBe(true);
  });

  it("links a field to one calculator at a time", () => {
    const target = { id: "price", onInsert: vi.fn() };
    openFx570Calculator("1", { target });
    openFx570Calculator("2", { target, slot: 2 });
    expect(getFx570Store(1).getState().activeTarget).toBeNull();
    expect(getFx570Store(2).getState().activeTarget?.id).toBe("price");
  });

  it("returns focus to the element used before opening", () => {
    const input = document.body.appendChild(document.createElement("input"));
    input.focus();
    openFx570Calculator();
    input.blur();
    minimizeFx570Calculator(1);
    expect(document.activeElement).toBe(input);
  });
});
