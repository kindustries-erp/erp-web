import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";
import { ReconciliationGuide } from "./ReconciliationGuide";

const columns: SheetGridColumn[] = [
  { key: "code", header: "Mã", width: 90, format: "text" },
  {
    key: "invoice",
    header: "Hóa đơn",
    width: 90,
    format: "text",
    tone: "fill",
    hint: "Chọn hóa đơn mà khoản tiền này trả cho.",
  },
  {
    key: "memo",
    header: "Ghi chú riêng",
    width: 90,
    format: "text",
    tone: "fill",
    hint: "Ghi chú của riêng anh chị.",
    draftOnly: true,
  },
];

it("bảng hướng dẫn chỉ liệt kê cột điền, nói rõ cột không ghi vào hệ thống", async () => {
  render(
    <ReconciliationGuide
      sheetLabel="Theo sao kê"
      columns={columns}
      topics={[]}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Hướng dẫn" }));
  expect(
    await screen.findByText("Chọn hóa đơn mà khoản tiền này trả cho."),
  ).toBeInTheDocument();
  expect(screen.queryByText("Mã")).not.toBeInTheDocument();
  expect(screen.getAllByText("Chỉ lưu nháp")).toHaveLength(1);
});
