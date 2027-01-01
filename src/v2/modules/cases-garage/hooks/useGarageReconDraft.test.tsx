import type * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { garageReconWebApi } from "../api/reconciliationGarageApi";
import { addDraftRow } from "../domain/garageReconWebDraft.rule";
import { garageReconWebFixture as view } from "../testing/garageReconWeb.fixture";
import { useGarageReconDraft } from "./useGarageReconDraft";

vi.mock("../api/reconciliationGarageApi", () => ({
  garageReconWebApi: { saveDraft: vi.fn() },
}));
const save = vi.mocked(garageReconWebApi.saveDraft);
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);
const setup = () => renderHook(() => useGarageReconDraft(view), { wrapper });
const wait = (ms = 1000) => act(() => vi.advanceTimersByTimeAsync(ms));

describe("useGarageReconDraft", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    save.mockReset().mockImplementation((_id, version) =>
      Promise.resolve({
        version: version + 1,
        savedAt: "2026-12-20T03:00:00Z",
      }),
    );
  });
  afterEach(() => vi.useRealTimers());

  it("điền liên tục chỉ lưu một lần với bản cuối; lần sau dùng version mới", async () => {
    const { result } = setup();
    act(() => {
      result.current.change((d) => addDraftRow(d, "a"));
      result.current.change((d) => addDraftRow(d, "b"));
    });
    expect(result.current.status).toBe("saving");
    await wait();
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0][2]).toHaveLength(2);
    expect(result.current.status).toBe("saved");
    act(() => result.current.change((d) => addDraftRow(d, "c")));
    await wait();
    expect(save.mock.calls[1][1]).toBe(1);
  });

  it("hoàn tác, làm lại và lưu bản sau cùng; sửa tiếp thì hết làm lại", async () => {
    const { result } = setup();
    const ids = () => result.current.draft.map((d) => d.id);
    act(() => result.current.undo());
    expect(result.current.status).toBe("clean");
    act(() => result.current.change((d) => addDraftRow(d, "a")));
    act(() => result.current.change((d) => addDraftRow(d, "b")));
    act(() => result.current.undo());
    expect(ids()).toEqual(["new:a"]);
    act(() => result.current.redo());
    expect(ids()).toEqual(["new:a", "new:b"]);
    act(() => result.current.undo());
    act(() => result.current.change((d) => addDraftRow(d, "c")));
    act(() => result.current.redo());
    expect(ids()).toEqual(["new:a", "new:c"]);
    await wait();
    expect(save.mock.lastCall?.[2]).toHaveLength(2);
  });

  it("409: dừng lưu, vẫn giữ ô đang điền trên máy", async () => {
    save.mockRejectedValue({ response: { status: 409 } });
    const { result } = setup();
    act(() => result.current.change((d) => addDraftRow(d, "a")));
    await wait();
    expect(result.current.status).toBe("conflict");
    act(() => result.current.change((d) => addDraftRow(d, "b")));
    await wait();
    expect(save).toHaveBeenCalledTimes(1);
    expect(result.current.draft).toHaveLength(2);
    await expect(result.current.flush()).resolves.toBe(false);
  });

  it("lỗi mạng: báo lỗi, flush lần sau lưu lại được", async () => {
    save.mockRejectedValueOnce(new Error("mạng"));
    const { result } = setup();
    act(() => result.current.change((d) => addDraftRow(d, "a")));
    await wait();
    expect(result.current.status).toBe("error");
    await act(async () => {
      await expect(result.current.flush()).resolves.toBe(true);
    });
    expect(result.current.status).toBe("saved");
  });
});
