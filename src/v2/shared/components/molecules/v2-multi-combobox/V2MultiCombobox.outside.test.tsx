import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2Combobox } from "../v2-combobox";
import { V2MultiCombobox } from "./V2MultiCombobox";

const options = [
  { value: "a", label: "Chi nhánh A" },
  { value: "b", label: "Chi nhánh B" },
];

const pointerDown = (el: Element) =>
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0 });
const tick = () => new Promise((r) => setTimeout(r, 50));

describe("V2MultiCombobox bấm ra ngoài và mở độc quyền", () => {
  it("đóng khi bấm ra ngoài", async () => {
    render(
      <div>
        <span>outside</span>
        <V2MultiCombobox
          options={options}
          value={[]}
          onValueChange={vi.fn()}
          placeholder="Chọn chi nhánh"
        />
      </div>,
    );
    const trigger = screen.getByRole("combobox", { name: "Chọn chi nhánh" });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await tick();

    pointerDown(screen.getByText("outside"));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("không đóng khi bấm vào danh sách (chọn nhiều liên tiếp)", async () => {
    render(
      <V2MultiCombobox
        options={options}
        value={[]}
        onValueChange={vi.fn()}
        placeholder="Chọn chi nhánh"
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Chọn chi nhánh" });
    fireEvent.click(trigger);
    await tick();

    const panel = document.querySelector("[data-v2-multi-combobox-panel]");
    expect(panel).not.toBeNull();
    pointerDown(screen.getByRole("option", { name: /Chi nhánh A/ }));
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("mở ô chọn đơn thì ô chọn nhiều đóng", async () => {
    render(
      <div>
        <V2MultiCombobox
          options={options}
          value={[]}
          onValueChange={vi.fn()}
          placeholder="Chọn chi nhánh"
        />
        <V2Combobox
          options={options}
          value={null}
          onValueChange={vi.fn()}
          placeholder="Chọn phòng ban"
          searchable={false}
        />
      </div>,
    );
    const multi = screen.getByRole("combobox", { name: "Chọn chi nhánh" });
    const single = screen.getByRole("combobox", { name: "Chọn phòng ban" });
    fireEvent.click(multi);
    await tick();
    expect(multi).toHaveAttribute("aria-expanded", "true");

    pointerDown(single);
    fireEvent.click(single);
    await tick();
    expect(multi).toHaveAttribute("aria-expanded", "false");
    expect(single).toHaveAttribute("aria-expanded", "true");
  });
});
