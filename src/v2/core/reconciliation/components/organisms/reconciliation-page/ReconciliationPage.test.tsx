import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ReconciliationPage,
  type ReconciliationPageProps,
} from "./ReconciliationPage";

type View = { id: string; version: number };
const mutation = () => ({ isPending: false, mutate: vi.fn() });
const session = (query: object) =>
  ({
    query: { isPending: false, isError: false, refetch: vi.fn(), ...query },
    refresh: mutation(),
    reload: mutation(),
  }) as unknown as ReconciliationPageProps<View>["session"];
const setup = (state: ReturnType<typeof session>, hasScope = true) =>
  render(
    <ReconciliationPage hasScope={hasScope} session={state} homeUrl="/">
      {(view, tools) => (
        <button type="button" onClick={() => tools.onRefresh(3)}>
          {view.id}
        </button>
      )}
    </ReconciliationPage>,
  );

describe("ReconciliationPage", () => {
  it("link thiếu kỳ", () => {
    setup(session({ isPending: true }), false);
    expect(screen.getByText("Chưa chọn kỳ đối soát")).toBeInTheDocument();
  });

  it("lỗi thì cho thử lại", () => {
    const state = session({ isError: true, error: new Error("x") });
    setup(state);
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(state.query.refetch).toHaveBeenCalledTimes(1);
  });

  it("có phiên thì đưa cho trang con, làm mới đúng bản nháp", () => {
    const state = session({ data: { id: "s", version: 1 } });
    setup(state);
    fireEvent.click(screen.getByText("s"));
    expect(state.refresh.mutate).toHaveBeenCalledWith(
      { id: "s", version: 3 },
      expect.anything(),
    );
  });
});
