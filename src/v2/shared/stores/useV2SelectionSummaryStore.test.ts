import { beforeEach, describe, expect, it } from "vitest";
import { useV2SelectionSummaryStore } from "./useV2SelectionSummaryStore";

const payload = { count: 2, metrics: [], primaryKey: "amount" };

describe("useV2SelectionSummaryStore", () => {
  beforeEach(() => {
    useV2SelectionSummaryStore.setState({ owner: null, payload: null });
  });

  it("lưu tổng và owner của bảng đẩy lên", () => {
    useV2SelectionSummaryStore.getState().setSummary("table-a", payload);
    const state = useV2SelectionSummaryStore.getState();
    expect(state.owner).toBe("table-a");
    expect(state.payload).toEqual(payload);
  });

  it("clearSummary của đúng owner thì xóa tổng", () => {
    const { setSummary, clearSummary } = useV2SelectionSummaryStore.getState();
    setSummary("table-a", payload);
    clearSummary("table-a");
    expect(useV2SelectionSummaryStore.getState().payload).toBeNull();
    expect(useV2SelectionSummaryStore.getState().owner).toBeNull();
  });

  it("clearSummary của owner khác không xóa tổng đang hiện", () => {
    const { setSummary, clearSummary } = useV2SelectionSummaryStore.getState();
    setSummary("table-a", payload);
    clearSummary("table-b");
    expect(useV2SelectionSummaryStore.getState().payload).toEqual(payload);
  });
});
