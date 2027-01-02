import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ReconciliationLegend } from "./ReconciliationLegend";

const fillSheets = [
  { key: "a", label: "Theo sao kê" },
  { key: "b", label: "Theo hóa đơn" },
];

it("sheet điền: nói màu nào điền được, ổ khóa chỉ khi có", () => {
  const props = { fillable: true, fillSheets, onSelectSheet: vi.fn() };
  const { rerender } = render(<ReconciliationLegend {...props} />);
  expect(screen.getByText("Điền được")).toBeInTheDocument();
  expect(screen.getByText("Đã sửa, chưa ghi")).toBeInTheDocument();
  expect(screen.queryByText("Chứng từ khác giữ")).not.toBeInTheDocument();
  rerender(<ReconciliationLegend {...props} hasLocks />);
  expect(screen.getByText("Chứng từ khác giữ")).toBeInTheDocument();
});

it("sheet tra cứu: bấm là sang sheet điền", () => {
  const onSelectSheet = vi.fn();
  render(
    <ReconciliationLegend
      fillable={false}
      fillSheets={fillSheets}
      onSelectSheet={onSelectSheet}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Theo hóa đơn" }));
  expect(onSelectSheet).toHaveBeenCalledWith("b");
});
