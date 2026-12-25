import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2DrawerNoteField } from "./V2DrawerNoteField";

const setup = (scrollHeight: number) => {
  const spy = vi
    .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
    .mockReturnValue(scrollHeight);
  const onChange = vi.fn();
  render(
    <V2DrawerNoteField aria-label="Ghi chú" value="a" onChange={onChange} />,
  );
  spy.mockRestore();
  return { onChange, box: screen.getByLabelText("Ghi chú") };
};

describe("V2DrawerNoteField", () => {
  it("một dòng khi ngắn, trả chuỗi khi gõ", () => {
    const { box, onChange } = setup(0);
    expect(box).toHaveAttribute("rows", "1");
    expect(box.style.height).toBe("");
    fireEvent.change(box, { target: { value: "ab" } });
    expect(onChange).toHaveBeenCalledWith("ab");
  });

  it("nội dung dài thì cao theo nội dung", () => {
    expect(setup(72).box.style.height).toBe("72px");
  });
});
