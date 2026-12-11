import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import {
  ColumnValueType,
  TableSortState,
  V2_ALL_MATCHING_VALUE,
} from "@/v2/shared/types/v2-table";
import {
  isOpen,
  open,
  renderFilter,
  trigger,
} from "./V2ColumnHeaderFilter.fixture";
import { V2ColumnHeaderFilterPanel } from "./V2ColumnHeaderFilter.panel";

describe("V2ColumnHeaderFilter", () => {
  beforeEach(() => useV2LocaleStore.setState({ locale: "vi" }));

  it("hides the filter icon until hover when nothing is active and aligns it to the end", () => {
    renderFilter();
    expect(trigger()).toHaveAttribute("data-active", "false");
    const iconWrap = trigger().querySelector("span.opacity-0");
    expect(iconWrap).not.toBeNull();
    expect(iconWrap?.className).toContain("ml-auto");
  });

  it("shows the active state with a highlighted icon and a dot", () => {
    renderFilter({ selected: ["a"] });
    expect(trigger()).toHaveAttribute("data-active", "true");
    const clearBtn = screen.getByRole("button", { name: /Xóa lọc cột/ });
    expect(clearBtn.className).toContain("text-primary");
    expect(clearBtn.querySelector("span.animate-ping")).not.toBeNull();
  });

  it("reports opening and closing to the table", () => {
    const props = renderFilter();
    open();
    expect(props.onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(props.onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("sorts from the panel and closes it", () => {
    const props = renderFilter({ sort: TableSortState.ASC });
    open();
    fireEvent.click(screen.getByRole("button", { name: /Sắp xếp tăng dần/ }));
    expect(props.onSortChange).toHaveBeenLastCalledWith(TableSortState.NONE);
    expect(isOpen()).toBe(false);
    open();
    fireEvent.click(screen.getByRole("button", { name: /Sắp xếp giảm dần/ }));
    expect(props.onSortChange).toHaveBeenLastCalledWith(TableSortState.DESC);
  });

  it("keeps selections pending until Apply is pressed", () => {
    const props = renderFilter();
    open();
    fireEvent.click(screen.getByRole("checkbox", { name: "Option A" }));
    expect(props.onSelectedChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Áp dụng" }));
    expect(props.onSelectedChange).toHaveBeenCalledWith(["a"]);
    expect(isOpen()).toBe(false);
  });

  it("discards pending changes when closed without applying", () => {
    const props = renderFilter();
    open();
    fireEvent.click(screen.getByRole("checkbox", { name: "Option A" }));
    fireEvent.keyDown(document, { key: "Escape" });
    open();
    expect(
      screen.getByRole("checkbox", { name: "Option A" }),
    ).not.toBeChecked();
    expect(props.onSelectedChange).not.toHaveBeenCalled();
  });

  it("does not emit anything when Apply changes nothing", () => {
    const props = renderFilter({ selected: ["a"], search: "HD" });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Áp dụng" }));
    expect(props.onSelectedChange).not.toHaveBeenCalled();
    expect(props.onSearchChange).not.toHaveBeenCalled();
    expect(props.onOperatorChange).not.toHaveBeenCalled();
  });

  it("narrows options with a debounced search but commits it only on Enter", async () => {
    const props = renderFilter();
    open();
    const input = screen.getByPlaceholderText("Tìm kiếm...");
    fireEvent.change(input, { target: { value: " HD " } });
    await waitFor(() =>
      expect(props.onOptionsSearchChange).toHaveBeenCalledWith(" HD "),
    );
    expect(props.onSearchChange).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(props.onSearchChange).toHaveBeenCalledWith("HD");
    expect(isOpen()).toBe(false);
  });

  it("applies select-all-matching with the typed keyword", () => {
    const props = renderFilter();
    open();
    fireEvent.change(screen.getByPlaceholderText("Tìm kiếm..."), {
      target: { value: "opt" },
    });
    fireEvent.click(
      screen.getByRole("checkbox", { name: "(Chọn tất cả kết quả tìm kiếm)" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Áp dụng" }));
    expect(props.onSelectedChange).toHaveBeenCalledWith([
      V2_ALL_MATCHING_VALUE,
      "opt",
    ]);
  });

  it("clears the column filters and closes", () => {
    const props = renderFilter({ selected: ["a"] });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    expect(props.onClear).toHaveBeenCalledTimes(1);
    expect(isOpen()).toBe(false);
  });

  it("shows clear sort button only when sorted and resets sort on click", () => {
    const unsorted = renderFilter({ sort: TableSortState.NONE });
    open();
    expect(
      screen.queryByRole("button", { name: "Bỏ sắp xếp" }),
    ).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });

    const sorted = renderFilter({ sort: TableSortState.DESC });
    expect(unsorted.onSortChange).not.toHaveBeenCalled();
    const triggers = screen.getAllByRole("button", { name: /Lọc cột/ });
    fireEvent.click(triggers[triggers.length - 1]);
    fireEvent.click(screen.getByRole("button", { name: "Bỏ sắp xếp" }));
    expect(sorted.onSortChange).toHaveBeenCalledWith(TableSortState.NONE);
  });

  it("renders semantic sort labels per column valueType", () => {
    renderFilter({ valueType: ColumnValueType.DATE });
    open();
    expect(screen.getByText("Cũ → mới")).toBeInTheDocument();
    expect(screen.getByText("Mới → cũ")).toBeInTheDocument();
  });

  it("auto-focuses the search input when opening the filter popover", () => {
    renderFilter();
    open();
    expect(screen.getByPlaceholderText("Tìm kiếm...")).toHaveFocus();
  });

  it("shows quick clear button on header only when filter is active and clears without opening popover", () => {
    renderFilter({ sort: TableSortState.ASC });
    expect(
      screen.queryByRole("button", { name: /Xóa lọc cột/ }),
    ).not.toBeInTheDocument();

    const active = renderFilter({ selected: ["a"] });
    const clearButtons = screen.getAllByRole("button", {
      name: /Xóa lọc cột/,
    });
    fireEvent.click(clearButtons[clearButtons.length - 1]);
    expect(active.onClear).toHaveBeenCalledTimes(1);
    expect(isOpen()).toBe(false);
  });

  it("renders quickPresets dropdown and applies selected preset immediately", () => {
    const props = renderFilter({
      valueType: ColumnValueType.NUMBER,
      quickPresets: [
        {
          key: "aging0_30",
          label: "0–30 ngày",
          filter: {
            operator: "between" as never,
            value: "0",
            valueTo: "30",
          },
        },
      ],
    });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Chọn nhanh nhóm..." }));
    fireEvent.click(screen.getByRole("button", { name: "0–30 ngày" }));
    expect(props.onOperatorChange).toHaveBeenCalledWith({
      operator: "between",
      value: "0",
      valueTo: "30",
    });
    expect(isOpen()).toBe(false);
  });

  it("toggles V2Popover guide with numbered steps, all operators, and z-index above filter popover", () => {
    renderFilter();
    open();
    const hintBtn = screen.getByRole("button", {
      name: "Hướng dẫn bộ lọc nâng cao",
    });
    expect(screen.queryByText("Cách sử dụng")).not.toBeInTheDocument();
    fireEvent.click(hintBtn);
    expect(screen.getByText("Cách sử dụng")).toBeInTheDocument();
    expect(screen.getByText("Ví dụ minh họa")).toBeInTheDocument();
    expect(screen.getByText(/51A-12345/)).toBeInTheDocument();
    expect(screen.getByText(/PT-GARA-001/)).toBeInTheDocument();
    expect(screen.getByText(/Không trống:/)).toBeInTheDocument();
    const dialogs = document.body.querySelectorAll('[class*="z-[460]"]');
    expect(dialogs.length).toBeGreaterThan(0);
    fireEvent.click(hintBtn);
    expect(screen.queryByText("Cách sử dụng")).not.toBeInTheDocument();
  });

  it("renders hide column button when onHideColumn is provided and closes on click", () => {
    const onHideColumn = vi.fn();
    renderFilter({ onHideColumn });
    open();
    const hideBtn = screen.getByRole("button", { name: "Ẩn cột" });
    fireEvent.click(hideBtn);
    expect(onHideColumn).toHaveBeenCalledTimes(1);
    expect(isOpen()).toBe(false);
  });

  it("also renders hide column button on date columns when onHideColumn is provided", () => {
    const onHideColumn = vi.fn();
    renderFilter({ valueType: ColumnValueType.DATE, onHideColumn });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Ẩn cột" }));
    expect(onHideColumn).toHaveBeenCalledTimes(1);
    expect(isOpen()).toBe(false);
  });

  it("does not render hide column button when onHideColumn is omitted", () => {
    renderFilter();
    open();
    expect(
      screen.queryByRole("button", { name: "Ẩn cột" }),
    ).not.toBeInTheDocument();
  });

  it("shows quick clear-sort button without filter ping dot when only sorted", () => {
    const props = renderFilter({ sort: TableSortState.ASC });
    expect(trigger()).toHaveAttribute("data-active", "false");
    expect(trigger().querySelector("span.animate-ping")).toBeNull();
    expect(
      screen.queryByRole("button", { name: /Xóa lọc cột/ }),
    ).not.toBeInTheDocument();

    const clearSortBtn = screen.getByRole("button", { name: /Bỏ sắp xếp cột/ });
    fireEvent.click(clearSortBtn);
    expect(props.onSortChange).toHaveBeenCalledWith(TableSortState.NONE);
    expect(isOpen()).toBe(false);
  });

  it("hides per-card Áp dụng button and commits selections immediately when autoCommit is true", () => {
    const onSelectedChange = vi.fn();
    render(
      <V2ColumnHeaderFilterPanel
        columnKey="brand"
        label="Hãng xe"
        valueType={ColumnValueType.TEXT}
        sort={TableSortState.NONE}
        onSortChange={vi.fn()}
        selected={[]}
        onSelectedChange={onSelectedChange}
        search=""
        onSearchChange={vi.fn()}
        onOperatorChange={vi.fn()}
        onDateRangeChange={vi.fn()}
        onClear={vi.fn()}
        onClose={vi.fn()}
        isActive={false}
        autoCommit
        optionsState={{
          options: [
            { value: "AUDI", label: "AUDI" },
            { value: "BMW", label: "BMW" },
          ],
          status: "ready",
          hasNextPage: false,
          isFetchingNextPage: false,
          onLoadMore: vi.fn(),
          onRetry: vi.fn(),
        }}
      />,
    );

    expect(
      screen.queryByRole("button", { name: "Áp dụng" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("AUDI"));
    expect(onSelectedChange).toHaveBeenCalledWith(["AUDI"]);
  });
});
