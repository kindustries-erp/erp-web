import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2LinkedDocument } from "./V2LinkedDocument";

describe("V2LinkedDocument", () => {
  it("có onOpen: bấm số chứng từ thì mở, kèm trạng thái và nút sao chép", () => {
    const onOpen = vi.fn();
    render(<V2LinkedDocument code="TN-1" status="Nháp" onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: "TN-1" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Nháp")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Sao chép/ }),
    ).toBeInTheDocument();
  });

  it("thiếu onOpen: số chứng từ chỉ là chữ", () => {
    render(<V2LinkedDocument code="TN-1" />);
    expect(screen.getByText("TN-1")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "TN-1" })).toBeNull();
  });
});
