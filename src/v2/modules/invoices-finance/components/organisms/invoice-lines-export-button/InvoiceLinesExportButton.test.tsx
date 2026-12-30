import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { InvoiceLinesExportButton } from "./InvoiceLinesExportButton";

it("bấm thì xuất; đang tạo file thì hiện tiến độ và khóa nút", () => {
  const start = vi.fn();
  const { rerender } = render(
    <InvoiceLinesExportButton
      hint="Theo bộ lọc"
      excel={{ busy: false, start }}
    />,
  );
  fireEvent.click(screen.getByRole("button"));
  expect(start).toHaveBeenCalledTimes(1);
  rerender(
    <InvoiceLinesExportButton
      hint="Theo bộ lọc"
      excel={{ busy: true, progressLabel: "Đang tạo 60%", start }}
    />,
  );
  expect(screen.getByRole("button")).toBeDisabled();
  expect(screen.getByText("Đang tạo 60%")).toBeInTheDocument();
});
