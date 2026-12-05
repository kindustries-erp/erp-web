import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { V2PhoneInput } from "./V2PhoneInput";

describe("V2PhoneInput", () => {
  it("hiển thị tiền tố +84 và bàn phím số", () => {
    render(
      <V2PhoneInput value="" onChange={() => undefined} aria-label="sdt" />,
    );
    expect(screen.getByText("+84")).toBeInTheDocument();
    expect(screen.getByLabelText("sdt")).toHaveAttribute(
      "inputmode",
      "numeric",
    );
  });

  it("gõ 0 đầu hoặc dán +84 thì chỉ giữ 9 số thuê bao", () => {
    const onChange = vi.fn();
    render(<V2PhoneInput value="" onChange={onChange} aria-label="sdt" />);
    const input = screen.getByLabelText("sdt");

    fireEvent.change(input, { target: { value: "0912345678" } });
    expect(onChange).toHaveBeenLastCalledWith("912345678");

    fireEvent.change(input, { target: { value: "+84 912 345 678" } });
    expect(onChange).toHaveBeenLastCalledWith("912345678");
  });
});
