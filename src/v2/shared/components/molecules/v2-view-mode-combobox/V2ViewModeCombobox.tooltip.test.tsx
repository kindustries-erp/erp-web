import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { V2ViewModeCombobox } from "./V2ViewModeCombobox";

const items = [
  { key: "audit", label: "Đối soát", isSystem: true },
  { key: "long", label: "Chế độ xem rất dài của phòng kế toán chi nhánh" },
];

/** Giả lập chữ bị cắt: mọi `.truncate` có scrollWidth lớn hơn clientWidth. */
const mockTruncated = (truncated: boolean) => {
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(
    function (this: HTMLElement) {
      return truncated && this.classList.contains("truncate") ? 300 : 100;
    },
  );
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100);
};

const trigger = () => screen.getByRole("button", { name: "Chế độ xem" });

describe("V2ViewModeCombobox: tooltip chỉ khi bị cắt", () => {
  afterEach(() => vi.restoreAllMocks());

  it("tên view hiện đủ thì không mở tooltip", async () => {
    mockTruncated(false);
    render(
      <V2ViewModeCombobox items={items} activeKey="audit" onSelect={vi.fn()} />,
    );
    fireEvent.focus(trigger());
    await new Promise((r) => setTimeout(r, 450));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("tên view bị cắt thì tooltip hiện đủ tên", async () => {
    mockTruncated(true);
    render(
      <V2ViewModeCombobox items={items} activeKey="long" onSelect={vi.fn()} />,
    );
    fireEvent.focus(trigger());
    await waitFor(() =>
      expect(screen.getByRole("tooltip")).toHaveTextContent(
        "Chế độ xem rất dài của phòng kế toán chi nhánh",
      ),
    );
    expect(trigger()).toHaveAccessibleName("Chế độ xem");
  });

  it("dòng trong menu: tên bị cắt thì rê chuột hiện tooltip đủ tên", async () => {
    mockTruncated(true);
    render(
      <V2ViewModeCombobox items={items} activeKey="audit" onSelect={vi.fn()} />,
    );
    fireEvent.click(trigger());
    fireEvent.pointerMove(
      screen.getByRole("option", { name: /phòng kế toán/ }),
    );
    await waitFor(
      () =>
        expect(screen.getByRole("tooltip")).toHaveTextContent(
          "Chế độ xem rất dài của phòng kế toán chi nhánh",
        ),
      { timeout: 1500 },
    );
  });

  it("dòng trong menu: tên hiện đủ thì không có tooltip", async () => {
    mockTruncated(false);
    render(
      <V2ViewModeCombobox items={items} activeKey="audit" onSelect={vi.fn()} />,
    );
    fireEvent.click(trigger());
    fireEvent.pointerMove(screen.getByRole("option", { name: /Đối soát/ }));
    await new Promise((r) => setTimeout(r, 500));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
