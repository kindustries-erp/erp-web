import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2AutocompleteInput } from "./V2AutocompleteInput";
import type { V2AutocompleteInputProps } from "./V2AutocompleteInput.type";

const options = [
  { value: "e1", label: "Nguyễn Văn An", description: "NV01" },
  { value: "e2", label: "Trần Bình", description: "NV02" },
];

function Harness(over: Partial<V2AutocompleteInputProps>) {
  const [text, setText] = React.useState("");
  return (
    <V2AutocompleteInput
      aria-label="Người làm"
      value={text}
      onChange={setText}
      options={options}
      onSelect={(o) => setText(o.label)}
      {...over}
    />
  );
}
const input = () => screen.getByRole("combobox", { name: "Người làm" });

describe("V2AutocompleteInput", () => {
  it("cỡ mặc định lg (h-10); sizeVariant=sm thì h-8 cho khớp ô form", () => {
    const { unmount } = render(<Harness />);
    expect(input().className).toMatch(/\bh-10\b/);
    unmount();
    render(<Harness sizeVariant="sm" />);
    expect(input().className).toMatch(/\bh-8\b/);
    expect(input().className).not.toMatch(/\bh-10\b/);
  });

  it("multiline: ô nhiều dòng, không nhận ký tự xuống dòng, vẫn chọn được gợi ý", () => {
    render(<Harness multiline sizeVariant="xs" />);
    expect(input().tagName).toBe("TEXTAREA");
    fireEvent.change(input(), { target: { value: "Dầu\nnhớt" } });
    expect(input()).toHaveValue("Dầu nhớt");
    fireEvent.change(input(), { target: { value: "Dầu nhớt\n" } });
    expect(input()).toHaveValue("Dầu nhớt");
    fireEvent.change(input(), { target: { value: "binh" } });
    fireEvent.click(screen.getByText("Trần Bình"));
    expect(input()).toHaveValue("Trần Bình");
  });

  it("gõ thì hiện gợi ý lọc không dấu; bấm gợi ý thì điền và đóng", () => {
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    fireEvent.change(input(), { target: { value: "van" } });
    expect(
      screen.getByRole("option", { name: /Nguyễn Văn An/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Trần Bình/ })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: /Nguyễn Văn An/ }));
    expect(onSelect).toHaveBeenCalledWith(options[0]);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("không khớp gợi ý nào thì không hiện danh sách, vẫn giữ chữ đã gõ", () => {
    const onChange = vi.fn();
    render(
      <V2AutocompleteInput
        aria-label="Người làm"
        value="Thợ thuê"
        onChange={onChange}
        options={options}
        onSelect={vi.fn()}
      />,
    );
    fireEvent.change(input(), { target: { value: "Thợ thuê ngoài" } });
    expect(onChange).toHaveBeenCalledWith("Thợ thuê ngoài");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("phím ↓ Enter chọn gợi ý; Esc đóng; gõ gọi tìm server", () => {
    const onSearchChange = vi.fn();
    render(<Harness onSearchChange={onSearchChange} />);
    fireEvent.change(input(), { target: { value: "n" } });
    expect(onSearchChange).toHaveBeenCalledWith("n");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(input()).toHaveValue("Nguyễn Văn An");
    fireEvent.change(input(), { target: { value: "Tr" } });
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });
  it("filterOptions=false giữ nguyên gợi ý từ server; có leftIcon và kiểu tel", () => {
    render(
      <Harness
        filterOptions={false}
        type="tel"
        inputMode="numeric"
        leftIcon={<span>+84</span>}
        options={[{ value: "c1", label: "+84 912 345 678 · An" }]}
      />,
    );
    fireEvent.change(input(), { target: { value: "912345" } });
    expect(screen.getByText("+84 912 345 678 · An")).toBeInTheDocument();
    expect(screen.getByText("+84")).toBeInTheDocument();
    expect(input()).toHaveAttribute("type", "tel");
    expect(input()).toHaveAttribute("inputmode", "numeric");
  });

  it("khung gợi ý render qua portal, không nằm trong khung overflow chứa ô (bảng dòng)", () => {
    const { container } = render(
      <div style={{ overflow: "auto", maxHeight: 40 }}>
        <Harness panelClassName="w-[26rem]" />
      </div>,
    );
    fireEvent.change(input(), { target: { value: "an" } });
    const panel = document.querySelector("[data-v2-autocomplete-panel]");
    expect(panel).not.toBeNull();
    expect(container.contains(panel)).toBe(false);
    expect(panel?.className).toMatch(/w-\[26rem\]/);
    expect(input()).toHaveAttribute("aria-controls", panel?.id);
  });

  it("bấm lại vào ô khi đang mở thì danh sách không đóng", () => {
    render(<Harness />);
    fireEvent.change(input(), { target: { value: "an" } });
    fireEvent.pointerDown(input());
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });
  it("cuộn trong danh sách gợi ý không lan lên document (drawer modal khóa cuộn)", () => {
    const onDocWheel = vi.fn();
    document.addEventListener("wheel", onDocWheel);
    render(<Harness />);
    fireEvent.change(input(), { target: { value: "n" } });
    fireEvent.wheel(screen.getByRole("listbox"));
    expect(onDocWheel).not.toHaveBeenCalled();
    document.removeEventListener("wheel", onDocWheel);
  });
});
