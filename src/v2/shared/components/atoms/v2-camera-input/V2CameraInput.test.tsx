import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2CameraInput } from "./V2CameraInput";

describe("V2CameraInput", () => {
  it("ẩn, mặc định mở camera sau và nhận nhiều ảnh", () => {
    const { getByTestId } = render(
      <V2CameraInput data-testid="cam" onFiles={vi.fn()} />,
    );
    const input = getByTestId("cam") as HTMLInputElement;
    expect(input.hidden).toBe(true);
    expect(input.getAttribute("capture")).toBe("environment");
    expect(input.multiple).toBe(true);
  });

  it("gọi onFiles khi có file, bỏ qua khi hủy", () => {
    const onFiles = vi.fn();
    const { getByTestId } = render(
      <V2CameraInput data-testid="cam" onFiles={onFiles} />,
    );
    const input = getByTestId("cam");
    const file = new File(["x"], "a.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
    fireEvent.change(input, { target: { files: [] } });
    expect(onFiles).toHaveBeenCalledTimes(1);
  });

  it("capture=false bỏ thuộc tính capture để chọn nhiều ảnh từ thư viện", () => {
    const { getByTestId } = render(
      <V2CameraInput data-testid="cam" capture={false} onFiles={vi.fn()} />,
    );
    const input = getByTestId("cam");
    expect(input.hasAttribute("capture")).toBe(false);
    expect((input as HTMLInputElement).multiple).toBe(true);
  });
});
