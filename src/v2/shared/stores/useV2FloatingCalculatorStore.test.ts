import { beforeEach, describe, expect, it } from "vitest";
import { useV2FloatingCalculatorStore } from "./useV2FloatingCalculatorStore";

describe("useV2FloatingCalculatorStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useV2FloatingCalculatorStore.getState().resetStore();
  });

  it("evaluates multi-line expressions, updates Ans, and appends history", () => {
    const store = useV2FloatingCalculatorStore.getState();
    store.setExpression("1500000 * 1.1", undefined, "en");
    expect(store.evaluateCurrent("en")).toBe(true);

    let state = useV2FloatingCalculatorStore.getState();
    expect(state.resultRaw).toBe("1650000");
    expect(state.ans).toBe(1650000);
    expect(state.history).toHaveLength(1);
    expect(state.history[0]?.seq).toBe(1);

    // Chaining binary operator right after evaluation uses Ans
    state.insertAtCursor(" ÷ 12");
    expect(useV2FloatingCalculatorStore.getState().expression).toBe("Ans ÷ 12");
    expect(useV2FloatingCalculatorStore.getState().evaluateCurrent("en")).toBe(
      true,
    );

    state = useV2FloatingCalculatorStore.getState();
    expect(state.resultRaw).toBe("137500");
    expect(state.history).toHaveLength(2);
  });

  it("inherits an older history result at cursor and recalculates entries", () => {
    const store = useV2FloatingCalculatorStore.getState();
    store.setExpression("100 + 50");
    store.evaluateCurrent("en");
    store.setExpression("20 * 3");
    store.evaluateCurrent("en");

    const firstId = useV2FloatingCalculatorStore.getState().history[0]!.id;
    // Start typing a new expression and move cursor inside parens
    useV2FloatingCalculatorStore.getState().setExpression("2 * ()", 5, "en");
    useV2FloatingCalculatorStore.getState().reuseResult(firstId, "en");
    expect(useV2FloatingCalculatorStore.getState().expression).toBe(
      "2 * (150)",
    );

    // Recalculate loads original expression back into editor and increments focusSeq
    const prevFocusSeq = useV2FloatingCalculatorStore.getState().focusSeq;
    useV2FloatingCalculatorStore.getState().recalculateEntry(firstId, "en");
    const state = useV2FloatingCalculatorStore.getState();
    expect(state.expression).toBe("100 + 50");
    expect(state.justEvaluated).toBe(false);
    expect(state.focusSeq).toBeGreaterThan(prevFocusSeq);
  });

  it("formats thousands on input, supports smart backspace, and toggles right-wing history", () => {
    const store = useV2FloatingCalculatorStore.getState();
    store.setExpression("10000", 5, "vi", true);
    expect(useV2FloatingCalculatorStore.getState().expression).toBe("10.000");

    // Smart backspace across thousand separator deletes digit before `.`
    useV2FloatingCalculatorStore.getState().setCursorPos(3); // right after `.`
    useV2FloatingCalculatorStore.getState().deleteAtCursor("vi");
    expect(useV2FloatingCalculatorStore.getState().expression).toBe("1.000");

    expect(useV2FloatingCalculatorStore.getState().historyOpen).toBe(false);
    useV2FloatingCalculatorStore.getState().toggleHistoryOpen();
    expect(useV2FloatingCalculatorStore.getState().historyOpen).toBe(true);
  });

  it("supports entry notes, removal, memory operations, and angle mode cycling", () => {
    const store = useV2FloatingCalculatorStore.getState();
    store.setExpression("500");
    store.evaluateCurrent("en");
    store.memoryAdd("en");
    expect(useV2FloatingCalculatorStore.getState().memory).toBe(500);

    store.setExpression("200");
    store.memorySubtract("en");
    expect(useV2FloatingCalculatorStore.getState().memory).toBe(300);

    store.memoryRecall();
    expect(useV2FloatingCalculatorStore.getState().expression).toBe("M");
    store.memoryClear();
    expect(useV2FloatingCalculatorStore.getState().memory).toBe(0);

    const entryId = useV2FloatingCalculatorStore.getState().history[0]!.id;
    store.updateEntryNote(entryId, "VAT invoice");
    expect(useV2FloatingCalculatorStore.getState().history[0]?.note).toBe(
      "VAT invoice",
    );

    store.cycleAngleMode();
    expect(useV2FloatingCalculatorStore.getState().angleMode).toBe("RAD");
    store.cycleAngleMode();
    expect(useV2FloatingCalculatorStore.getState().angleMode).toBe("GRAD");

    store.removeEntry(entryId);
    expect(useV2FloatingCalculatorStore.getState().history).toHaveLength(0);
  });

  it("links activeTarget, evaluates and inserts result back, and clears matching target", () => {
    const inserted: number[] = [];
    const store = useV2FloatingCalculatorStore.getState();
    store.setActiveTarget({
      id: "field-1",
      label: "Thành tiền",
      onInsert: (val) => inserted.push(val),
    });

    store.setExpression("250000 * 1.1", undefined, "en");
    expect(store.applyResultToTarget("en")).toBe(true);
    expect(inserted).toEqual([275000]);
    expect(useV2FloatingCalculatorStore.getState().history).toHaveLength(1);

    // Override value (e.g. from Tape Log row)
    expect(store.applyResultToTarget("en", "999")).toBe(true);
    expect(inserted).toEqual([275000, 999]);

    // Clearing non-matching id preserves target; matching id clears it
    store.clearTargetIfMatch("field-other");
    expect(useV2FloatingCalculatorStore.getState().activeTarget?.id).toBe(
      "field-1",
    );
    store.clearTargetIfMatch("field-1");
    expect(useV2FloatingCalculatorStore.getState().activeTarget).toBeNull();
  });
});
