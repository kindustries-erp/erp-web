import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../garageCaseConfigForm.locale";
import { GarageCaseNotesField } from "./GarageCaseNotesField";

describe("GarageCaseNotesField", () => {
  it("trả nội dung đang gõ", () => {
    const onChange = vi.fn();
    render(<GarageCaseNotesField value="cũ" onChange={onChange} />);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "mới" },
    });
    expect(onChange).toHaveBeenCalledWith("mới");
  });
});
