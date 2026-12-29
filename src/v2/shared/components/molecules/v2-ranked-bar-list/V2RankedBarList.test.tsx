import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { V2RankedBarList } from "./V2RankedBarList";

const base = {
  color: "#1baf7a",
  ariaLabel: "Khách",
  emptyLabel: "Chưa có số liệu",
  formatValue: (value: number) => `${value} tr`,
};

describe("V2RankedBarList", () => {
  it("bấm dòng có onSelect; dòng không có thì không phải nút", async () => {
    const onSelect = vi.fn();
    render(
      <V2RankedBarList
        {...base}
        items={[
          { key: "a", label: "Khách A", value: 80, onSelect },
          { key: "r", label: "Còn lại", value: 40, muted: true },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Khách A/ }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByText("40 tr")).toBeInTheDocument();
  });

  it("thanh dài theo dòng lớn nhất", () => {
    render(
      <V2RankedBarList
        {...base}
        items={[
          { key: "a", label: "A", value: 80 },
          { key: "b", label: "B", value: 40 },
        ]}
      />,
    );
    const bars = screen.getAllByRole("progressbar");
    expect(bars[0]).toHaveAttribute("aria-valuenow", "100");
    expect(bars[1]).toHaveAttribute("aria-valuenow", "50");
  });

  it("không có dòng thì hiện câu trống", () => {
    render(<V2RankedBarList {...base} items={[]} />);
    expect(screen.getByText("Chưa có số liệu")).toBeInTheDocument();
  });
});
