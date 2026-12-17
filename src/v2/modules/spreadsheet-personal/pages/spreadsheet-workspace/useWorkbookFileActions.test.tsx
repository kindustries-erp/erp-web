import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { spreadsheetPersonalApi } from "../../api/spreadsheetPersonalApi";
import {
  createDefaultSheet,
  useSpreadsheetState,
} from "@/v2/core/spreadsheet-core";
import { useWorkbookFileActions } from "./useWorkbookFileActions";

function wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

function useHarness() {
  const state = useSpreadsheetState();
  return { state, actions: useWorkbookFileActions(state) };
}

describe("useWorkbookFileActions", () => {
  it("creates a workbook on first save and stores the returned id", async () => {
    const create = vi
      .spyOn(spreadsheetPersonalApi, "create")
      .mockResolvedValue({ id: "wb-new" } as Awaited<
        ReturnType<typeof spreadsheetPersonalApi.create>
      >);
    const { result } = renderHook(useHarness, { wrapper });

    await act(() => result.current.actions.handleSave());

    expect(create).toHaveBeenCalledTimes(1);
    expect(result.current.state.workbookId).toBe("wb-new");
    expect(result.current.state.isDirty).toBe(false);
    create.mockRestore();
  });

  it("sends the base stamp and opens the conflict prompt on 409", async () => {
    const update = vi
      .spyOn(spreadsheetPersonalApi, "update")
      .mockRejectedValueOnce({
        response: { status: 409, data: { code: "SPREADSHEET_STALE" } },
      })
      .mockResolvedValueOnce({
        id: "wb-1",
        updatedAt: "2026-12-09T12:00:00.000Z",
      } as Awaited<ReturnType<typeof spreadsheetPersonalApi.update>>);
    const sync = {
      baseUpdatedAt: "2026-12-09T10:00:00.000Z",
      setBaseUpdatedAt: vi.fn(),
      refresh: vi.fn(),
    };
    const { result } = renderHook(
      () => {
        const state = useSpreadsheetState({
          workbookId: "wb-1",
          title: "T",
          sheets: [createDefaultSheet(1)],
          activeSheetId: "",
          selection: { start: { row: 0, col: 0 }, end: { row: 0, col: 0 } },
          isDirty: true,
        });
        return { state, actions: useWorkbookFileActions(state, sync) };
      },
      { wrapper },
    );

    await act(() => result.current.actions.handleSave());
    expect(update.mock.calls[0][1]).toMatchObject({
      expectedUpdatedAt: "2026-12-09T10:00:00.000Z",
    });
    expect(result.current.actions.saveConflict).toBe(true);
    expect(sync.refresh).toHaveBeenCalled();

    await act(() => result.current.actions.handleSave(true));
    expect(update.mock.calls[1][1]).not.toHaveProperty("expectedUpdatedAt");
    expect(result.current.actions.saveConflict).toBe(false);
    expect(sync.setBaseUpdatedAt).toHaveBeenCalledWith(
      "2026-12-09T12:00:00.000Z",
    );
    update.mockRestore();
  });

  it("starts a fresh workbook with no id", () => {
    const { result } = renderHook(useHarness, { wrapper });
    act(() => result.current.state.setCellValue("A1", "5"));

    act(() => result.current.actions.handleNewWorkbook());

    expect(result.current.state.workbookId).toBeNull();
    expect(result.current.state.activeSheet.cells.A1?.raw ?? "").toBe("");
    expect(result.current.actions.isExporting).toBe(false);
  });
});
