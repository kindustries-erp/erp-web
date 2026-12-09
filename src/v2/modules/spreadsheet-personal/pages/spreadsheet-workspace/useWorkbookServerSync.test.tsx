import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { spreadsheetPersonalApi } from "../../api/spreadsheetPersonalApi";
import type { SpreadsheetPersonalDetail } from "../../api/spreadsheetPersonalApi.types";
import {
  resolveServerCopy,
  useWorkbookServerSync,
  type UseWorkbookServerSyncParams,
} from "./useWorkbookServerSync";

function wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

const detail = (updatedAt: string) =>
  ({
    id: "wb-1",
    title: "T",
    sheets: [],
    activeSheetId: null,
    updatedAt,
  }) as unknown as SpreadsheetPersonalDetail;

const params = (
  over: Partial<UseWorkbookServerSyncParams>,
): UseWorkbookServerSyncParams => ({
  urlId: "wb-1",
  setUrlId: vi.fn(),
  workbookId: "wb-1",
  isDirty: false,
  initialBaseUpdatedAt: null,
  onLoaded: vi.fn(),
  ...over,
});

const T1 = "2026-12-09T10:00:00.000Z";
const T2 = "2026-12-09T11:00:00.000Z";

describe("resolveServerCopy", () => {
  it("keeps the open copy when the server is not newer", () => {
    expect(resolveServerCopy(T1, T1, true)).toBe("keep");
    expect(resolveServerCopy(T1, T2, false)).toBe("keep");
  });
  it("loads a newer server copy when nothing is unsaved", () => {
    expect(resolveServerCopy(T2, T1, false)).toBe("load");
    expect(resolveServerCopy(T2, null, false)).toBe("load");
  });
  it("flags a newer server copy when there are unsaved changes", () => {
    expect(resolveServerCopy(T2, T1, true)).toBe("stale");
  });
});

describe("useWorkbookServerSync", () => {
  afterEach(() => vi.restoreAllMocks());

  it("reloads from the server even when a clean draft was restored", async () => {
    vi.spyOn(spreadsheetPersonalApi, "getById").mockResolvedValue(detail(T2));
    const onLoaded = vi.fn();
    const { result } = renderHook(
      () =>
        useWorkbookServerSync(params({ initialBaseUpdatedAt: T1, onLoaded })),
      { wrapper },
    );
    await waitFor(() => expect(onLoaded).toHaveBeenCalledTimes(1));
    expect(result.current.baseUpdatedAt).toBe(T2);
    expect(result.current.staleDetail).toBeNull();
  });

  it("keeps a dirty draft and exposes the newer copy as stale", async () => {
    vi.spyOn(spreadsheetPersonalApi, "getById").mockResolvedValue(detail(T2));
    const onLoaded = vi.fn();
    const { result } = renderHook(
      () =>
        useWorkbookServerSync(
          params({ initialBaseUpdatedAt: T1, isDirty: true, onLoaded }),
        ),
      { wrapper },
    );
    await waitFor(() => expect(result.current.staleDetail).not.toBeNull());
    expect(onLoaded).not.toHaveBeenCalled();

    act(() => result.current.dismissStale());
    expect(result.current.staleDetail).toBeNull();
    expect(result.current.baseUpdatedAt).toBe(T2);
  });

  it("refetches when the browser tab becomes visible again", async () => {
    const getById = vi
      .spyOn(spreadsheetPersonalApi, "getById")
      .mockResolvedValue(detail(T1));
    renderHook(
      () => useWorkbookServerSync(params({ initialBaseUpdatedAt: T1 })),
      { wrapper },
    );
    await waitFor(() => expect(getById).toHaveBeenCalledTimes(1));
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await waitFor(() => expect(getById).toHaveBeenCalledTimes(2));
  });
});
