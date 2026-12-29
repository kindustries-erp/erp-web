import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useJournalEntriesPage } from "./JournalEntriesPage.hook";

vi.mock("@/v2/core/journal-entries", () => ({
  buildJournalEntryColumns: () => [],
  useJournalFlow: () => ({
    t: (_key: string, fallback: string) => fallback,
    ask: vi.fn(),
    askApprove: vi.fn(),
  }),
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const setUrl = (url: string) => window.history.replaceState(null, "", url);

describe("useJournalEntriesPage: mở thẳng bút toán từ URL", () => {
  beforeEach(() => setUrl("/journal-entries-finance"));

  it("?tab=pending&open=<id> mở sẵn drawer bút toán đó", () => {
    setUrl("/journal-entries-finance?tab=pending&open=je-1");
    const { result } = renderHook(() => useJournalEntriesPage());
    expect(result.current.detailId).toBe("je-1");
  });

  it("không có open thì không mở drawer", () => {
    const { result } = renderHook(() => useJournalEntriesPage());
    expect(result.current.detailId).toBeNull();
  });

  it("mở và đóng drawer ghi lên URL, giữ nguyên tab", () => {
    setUrl("/journal-entries-finance?tab=pending");
    const { result } = renderHook(() => useJournalEntriesPage());

    act(() => result.current.setDetailId("je-2"));
    expect(result.current.detailId).toBe("je-2");
    expect(window.location.search).toContain("open=je-2");
    expect(window.location.search).toContain("tab=pending");

    act(() => result.current.setDetailId(null));
    expect(result.current.detailId).toBeNull();
    expect(window.location.search).not.toContain("open=");
  });
});
