import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { V2FilterRow } from "./V2FilterRow";

const base = { columnKey: "status", title: "Trạng thái" };

describe("V2FilterRow", () => {
  beforeEach(() => useV2LocaleStore.setState({ locale: "vi" }));

  it("chưa lọc: không có nút gỡ, không render thân; bấm dòng thì mở", () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <V2FilterRow
        {...base}
        open={false}
        onOpenChange={onOpenChange}
        onClear={vi.fn()}
      >
        <p>nội dung</p>
      </V2FilterRow>,
    );
    expect(screen.queryByText("nội dung")).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Trạng thái" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(container.querySelector("#filter-card-status")).not.toBeNull();
  });

  it("đang lọc: hiện giá trị trên dòng và gỡ được mà không mở dòng", () => {
    const onClear = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <V2FilterRow
        {...base}
        summary="Chờ duyệt"
        open={false}
        onOpenChange={onOpenChange}
        onClear={onClear}
      >
        x
      </V2FilterRow>,
    );
    expect(screen.getByTestId("filter-row-summary")).toHaveTextContent(
      "Chờ duyệt",
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Gỡ bộ lọc: Trạng thái" }),
    );
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("nút phụ nằm trên dòng, bấm không mở dòng, có cả khi chưa lọc", () => {
    const onOpenChange = vi.fn();
    const onAction = vi.fn();
    render(
      <V2FilterRow
        {...base}
        open={false}
        onOpenChange={onOpenChange}
        action={<button onClick={onAction}>phụ</button>}
      >
        x
      </V2FilterRow>,
    );
    fireEvent.click(screen.getByRole("button", { name: "phụ" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("nút ghim chỉ hiện khi có onTogglePin; bấm ghim không mở dòng", () => {
    const onTogglePin = vi.fn();
    const onOpenChange = vi.fn();
    const row = (props: object) => (
      <V2FilterRow
        {...base}
        open={false}
        onOpenChange={onOpenChange}
        {...props}
      >
        x
      </V2FilterRow>
    );
    const { rerender } = render(row({}));
    expect(screen.getAllByRole("button")).toHaveLength(1);
    rerender(row({ onTogglePin }));
    const pin = screen.getByRole("button", {
      name: "Ghim ra ngoài danh sách: Trạng thái",
    });
    expect(pin).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(pin);
    expect(onTogglePin).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
    rerender(row({ onTogglePin, pinned: true }));
    expect(
      screen.getByRole("button", { name: "Bỏ ghim: Trạng thái" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("touch: dòng cao 44px", () => {
    render(
      <V2FilterRow {...base} touch open onOpenChange={vi.fn()}>
        x
      </V2FilterRow>,
    );
    expect(screen.getByRole("button", { name: "Trạng thái" })).toHaveClass(
      "h-11",
    );
  });
});
