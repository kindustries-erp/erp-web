import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { spreadsheetPersonalApi } from "../../api/spreadsheetPersonalApi";
import type {
  SpreadsheetPersonalDetail,
  SpreadsheetPersonalListResponse,
} from "../../api/spreadsheetPersonalApi.types";
import { SavedSpreadsheetsDrawer } from "./SavedSpreadsheetsDrawer";

const summary = {
  id: "wb-1",
  title: "Chi phí quý 4",
  description: null,
  activeSheetId: null,
  sheetCount: 2,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-02T00:00:00.000Z",
  isDeleted: false,
};

describe("SavedSpreadsheetsDrawer", () => {
  afterEach(() => vi.restoreAllMocks());

  it("opens a saved workbook when its row button is clicked", async () => {
    vi.spyOn(spreadsheetPersonalApi, "list").mockResolvedValue({
      items: [summary],
      total: 1,
      page: 1,
      pageSize: 50,
    } as unknown as SpreadsheetPersonalListResponse);
    const detail = {
      ...summary,
      sheets: [],
      extraData: {},
    } as SpreadsheetPersonalDetail;
    vi.spyOn(spreadsheetPersonalApi, "getById").mockResolvedValue(detail);
    const onSelect = vi.fn();
    const onClose = vi.fn();
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={qc}>
        <SavedSpreadsheetsDrawer
          open
          activeWorkbookId="wb-1"
          onClose={onClose}
          onSelectWorkbook={onSelect}
        />
      </QueryClientProvider>,
    );

    const row = await screen.findByRole("button", { name: /Chi phí quý 4/ });
    fireEvent.click(row);

    await waitFor(() => expect(onSelect).toHaveBeenCalledWith(detail));
    expect(onClose).toHaveBeenCalled();
  });
});
