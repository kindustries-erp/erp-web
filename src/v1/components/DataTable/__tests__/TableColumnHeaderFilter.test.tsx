import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TableColumnHeaderFilter } from "../TableColumnHeaderFilter";
import {
  evaluateNumberFilter,
  evaluateTextFilter,
  filterClientItems,
} from "../createColumnHeaderFilter";
import { NumberFilterOperator, TextFilterOperator } from "../types";
import { operationalApi } from "@/modules/operational/api/operationalApi";

vi.mock("@/modules/operational/api/operationalApi", () => ({
  operationalApi: {
    getInventoryStockColumnOptions: vi.fn(),
  },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (k: string, d?: string) => d || k,
  }),
}));

describe("TableColumnHeaderFilter Component", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
  });

  it("does NOT call operationalApi or fetchOptions when hideFilter is true (e.g. date columns)", async () => {
    const fetchOptionsMock = vi.fn();

    render(
      <QueryClientProvider client={queryClient}>
        <TableColumnHeaderFilter
          title="Ngày tiếp nhận"
          columnKey="caseDate"
          sortState="none"
          onSortChange={vi.fn()}
          searchValue=""
          onSearchChange={vi.fn()}
          selectedFilters={[]}
          onFilterChange={vi.fn()}
          hideFilter={true}
          hideFooter={true}
          fetchOptions={fetchOptionsMock}
          dateRangeSlot={({ close }) => (
            <div data-testid="date-slot">
              <span>Date Range Picker</span>
              <button onClick={close}>Close</button>
            </div>
          )}
        />
      </QueryClientProvider>,
    );

    // Click trigger to open popover
    const trigger = screen.getByText("Ngày tiếp nhận");
    fireEvent.click(trigger);

    // dateRangeSlot is rendered
    expect(screen.getByTestId("date-slot")).toBeDefined();
    expect(screen.getByText("Date Range Picker")).toBeDefined();

    // Verification: Neither fetchOptions nor operationalApi was called
    expect(fetchOptionsMock).not.toHaveBeenCalled();
    expect(
      operationalApi.getInventoryStockColumnOptions,
    ).not.toHaveBeenCalled();
  });

  it("does NOT call operationalApi fallback when fetchOptions is omitted and queryKeyPrefix is not inventory-stock", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TableColumnHeaderFilter
          title="Custom Column"
          columnKey="customCol"
          queryKeyPrefix="custom-module-prefix"
          sortState="none"
          onSortChange={vi.fn()}
          searchValue=""
          onSearchChange={vi.fn()}
          selectedFilters={[]}
          onFilterChange={vi.fn()}
          hideFilter={true}
        />
      </QueryClientProvider>,
    );

    const trigger = screen.getByText("Custom Column");
    fireEvent.click(trigger);

    expect(
      operationalApi.getInventoryStockColumnOptions,
    ).not.toHaveBeenCalled();
  });

  it("filters column options and client items ignoring diacritics, case, and underscores", () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TableColumnHeaderFilter
          title="Tên tệp"
          columnKey="fileName"
          sortState="none"
          onSortChange={vi.fn()}
          searchValue=""
          onSearchChange={vi.fn()}
          selectedFilters={[]}
          onFilterChange={vi.fn()}
          filterOptions={[
            { label: "112026QĐNV-GANSG-04_-_Mai_Bui_H.pdf", value: "f1" },
            { label: "Hóa_đơn_khác.xml", value: "f2" },
          ]}
        />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByText("Tên tệp"));
    const searchInput = screen.getByPlaceholderText(/Tìm\.\.\./);
    fireEvent.change(searchInput, { target: { value: "mai bui" } });

    expect(
      screen.getByText("112026QĐNV-GANSG-04_-_Mai_Bui_H.pdf"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Hóa_đơn_khác.xml")).not.toBeInTheDocument();

    expect(
      evaluateTextFilter("Hóa_đơn_01", "hoa don", TextFilterOperator.CONTAINS),
    ).toBe(true);

    const rows = [
      { id: "1", name: "112026QĐNV-GANSG-04_-_Mai_Bui_H" },
      { id: "2", name: "Khác" },
    ];
    const filtered = filterClientItems(rows, {
      sorts: [],
      setSort: vi.fn(),
      columnFilters: {},
      setColumnFilter: vi.fn(),
      columnSearch: { name: "MAI BÙI" },
      setColumnSearch: vi.fn(),
    });
    expect(filtered.map((r) => r.id)).toEqual(["1"]);
  });

  it("filters numeric options and client items with dot/comma thousand and decimal formats", () => {
    render(
      <QueryClientProvider client={queryClient}>
        <TableColumnHeaderFilter
          title="Số tiền"
          columnKey="amount"
          sortState="none"
          onSortChange={vi.fn()}
          searchValue=""
          onSearchChange={vi.fn()}
          selectedFilters={[]}
          onFilterChange={vi.fn()}
          formatOptionLabel={(val) => Number(val).toLocaleString("vi-VN")}
          filterOptions={[
            { label: "1500000", value: "1500000" },
            { label: "250.5", value: "250.5" },
          ]}
        />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByText("Số tiền"));
    const searchInput = screen.getByPlaceholderText(/Tìm\.\.\./);
    fireEvent.change(searchInput, { target: { value: "1,500,000" } });

    expect(screen.getByText("1.500.000")).toBeInTheDocument();
    expect(screen.queryByText("250,5")).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "250,5" } });
    expect(screen.getByText("250,5")).toBeInTheDocument();

    expect(
      evaluateNumberFilter(
        "1.250.000,5",
        "1250000.5",
        NumberFilterOperator.EQUALS,
      ),
    ).toBe(true);
    expect(
      evaluateNumberFilter(500000, "500.000", NumberFilterOperator.EQUALS),
    ).toBe(true);
    expect(
      evaluateNumberFilter(10.5, "10,2", NumberFilterOperator.BETWEEN, "10,8"),
    ).toBe(true);

    const rows = [
      { id: "1", total: 1500000 },
      { id: "2", total: 10.5 },
      { id: "3", total: 200 },
    ];
    expect(
      filterClientItems(rows, {
        sorts: [],
        setSort: vi.fn(),
        columnFilters: {},
        setColumnFilter: vi.fn(),
        columnSearch: { total: "1.500.000; 10,5" },
        setColumnSearch: vi.fn(),
      }).map((r) => r.id),
    ).toEqual(["1", "2"]);
  });

  it("queries server options with search keyword and renders formatted VND labels", async () => {
    const fetchOptions = vi.fn().mockResolvedValue({
      items: [{ label: "1500000.00", value: "1500000.00" }],
      total: 1,
      next: null,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <TableColumnHeaderFilter
          title="Tiền vào"
          columnKey="thu"
          sortState="none"
          onSortChange={vi.fn()}
          searchValue=""
          onSearchChange={vi.fn()}
          selectedFilters={[]}
          onFilterChange={vi.fn()}
          fetchOptions={fetchOptions}
          formatOptionLabel={(val) =>
            `${Number(val).toLocaleString("vi-VN")} đ`
          }
        />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByText("Tiền vào"));
    const searchInput = screen.getByPlaceholderText(/Tìm\.\.\./);
    fireEvent.change(searchInput, { target: { value: "1.500.000" } });

    await waitFor(() => {
      expect(fetchOptions).toHaveBeenCalledWith(
        expect.objectContaining({ columnKey: "thu", search: "1.500.000" }),
      );
      expect(screen.getByText("1.500.000 đ")).toBeInTheDocument();
    });
  });
});
