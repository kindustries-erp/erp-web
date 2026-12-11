import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2AmountInWords } from "./V2AmountInWords";

describe("V2AmountInWords", () => {
  it("hiện số tiền bằng chữ tiếng Việt", () => {
    render(<V2AmountInWords value={100000} />);
    expect(screen.getByTestId("v2-amount-in-words").textContent).toBe(
      "Bằng chữ: Một trăm nghìn đồng",
    );
  });

  it("chỉ in đậm nhãn 'Bằng chữ:', phần số tiền chữ thường", () => {
    render(<V2AmountInWords value={100000} />);
    const el = screen.getByTestId("v2-amount-in-words");
    expect(el.className).not.toContain("font-semibold");
    const bold = el.querySelectorAll(".font-semibold");
    expect(bold).toHaveLength(1);
    expect(bold[0].textContent).toBe("Bằng chữ:");
  });

  it("không render khi giá trị bằng 0 hoặc rỗng", () => {
    const { rerender } = render(<V2AmountInWords value={0} />);
    expect(screen.queryByTestId("v2-amount-in-words")).toBeNull();
    rerender(<V2AmountInWords value="" />);
    expect(screen.queryByTestId("v2-amount-in-words")).toBeNull();
  });
});
