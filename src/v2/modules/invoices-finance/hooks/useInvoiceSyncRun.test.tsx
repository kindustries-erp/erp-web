import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { loadRunHistory } = vi.hoisted(() => ({ loadRunHistory: vi.fn() }));
vi.mock("./invoiceSyncRuns.loader", () => ({
  loadRunHistory,
  SYNC_RUNS_QUERY_KEY: ["einvoice-sync-runs"],
}));

import { useInvoiceSyncRun } from "./useInvoiceSyncRun";
import { useInvoiceSyncRunsStore } from "./useInvoiceSyncRunsStore";

const client = new QueryClient();
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);
const s = () => useInvoiceSyncRunsStore.getState();
const event = (runId: string, over = {}) => ({
  processId: "p",
  type: "bulk",
  runId,
  total: 2,
  current: 1,
  message: "đang chạy",
  completed: false,
  ...over,
});

const render = (direction: "IN" | "OUT" = "OUT") =>
  renderHook(
    ({ d }) =>
      useInvoiceSyncRun({ kinds: ["gdt-range", "xml-refetch"], direction: d }),
    { wrapper, initialProps: { d: direction } },
  );

describe("useInvoiceSyncRun", () => {
  beforeEach(() => {
    s().clear();
    loadRunHistory.mockReset();
  });

  it("chưa có lượt thì terminal trống", () => {
    expect(render().result.current.run.status).toBe("idle");
  });

  it("start: mở lượt của mình theo loại và chiều, nhận SSE", () => {
    const { result } = render();
    let id = "";
    act(() => {
      id = result.current.start("gdt-range");
    });
    expect(s().runs[id]).toMatchObject({ kind: "gdt-range", direction: "OUT" });
    act(() => s().applyEvent(event(id, { seq: 1 })));
    expect(result.current.running).toBe(true);
    expect(result.current.run.lines).toHaveLength(1);
  });

  it("đóng rồi mở lại drawer (hook mới) vẫn thấy lượt đang chạy cùng chiều", () => {
    act(() => {
      s().applyEvent(
        event("cron-1", {
          seq: 1,
          kind: "gdt-range",
          direction: "OUT",
          trigger: "cron",
        }),
      );
    });
    const { result, rerender } = render();
    expect(result.current.run.runId).toBe("cron-1");
    expect(result.current.current?.trigger).toBe("cron");
    rerender({ d: "IN" });
    expect(result.current.run.status).toBe("idle");
  });

  it("request lỗi ghi vào lượt vừa mở; lượt khác đang chạy thì hiện lượt đó", () => {
    const { result } = render();
    act(() => {
      result.current.start("gdt-range");
    });
    act(() => result.current.fail("Lỗi mạng"));
    expect(result.current.run.status).toBe("error");
    expect(
      result.current.run.lines[result.current.run.lines.length - 1]?.message,
    ).toBe("Lỗi mạng");

    act(() =>
      s().applyEvent(event("busy", { kind: "xml-refetch", direction: "OUT" })),
    );
    expect(result.current.run.runId).toBe("busy");
  });

  it("attach: bỏ lượt tạm vừa mở, nối vào lượt theo runId và nạp log cũ", () => {
    const { result } = render();
    let tmp = "";
    act(() => {
      tmp = result.current.start("gdt-range");
    });
    act(() => result.current.attach("r9"));
    expect(s().runs[tmp]).toBeUndefined();
    expect(loadRunHistory).toHaveBeenCalledWith(client, "r9", {
      withMeta: true,
    });
  });

  it("complete đóng lượt còn running; reset bỏ lượt đã xong", () => {
    const { result } = render();
    let id = "";
    act(() => {
      id = result.current.start("xml-refetch");
    });
    act(() => result.current.complete(id));
    expect(result.current.run.status).toBe("done");
    act(() => result.current.reset());
    expect(result.current.run.status).toBe("idle");
  });
  it("không còn lượt đang chạy thì hiện lượt gần nhất đã xong cùng chiều", () => {
    act(() => {
      s().applyEvent(
        event("old", {
          seq: 1,
          kind: "gdt-range",
          direction: "OUT",
          at: "2026-12-18T01:00:00Z",
        }),
      );
      s().applyEvent(
        event("old", {
          seq: 2,
          stage: "done",
          completed: true,
          message: "xong",
        }),
      );
      s().applyEvent(
        event("new", {
          seq: 1,
          kind: "gdt-range",
          direction: "OUT",
          at: "2026-12-18T02:00:00Z",
        }),
      );
      s().applyEvent(
        event("new", {
          seq: 2,
          kind: "gdt-range",
          direction: "OUT",
          stage: "done",
          completed: true,
          message: "xong",
        }),
      );
      s().applyEvent(
        event("other", {
          seq: 1,
          kind: "gdt-range",
          direction: "IN",
          at: "2026-12-18T03:00:00Z",
        }),
      );
    });
    const { result } = render("OUT");
    expect(result.current.current?.runId).toBe("new");
    expect(result.current.run.status).toBe("done");
    expect(result.current.running).toBe(false);
  });
});
