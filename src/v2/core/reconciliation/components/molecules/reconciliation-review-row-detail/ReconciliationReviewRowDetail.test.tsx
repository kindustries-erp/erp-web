import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReconciliationReviewRowDetail } from "./ReconciliationReviewRowDetail";

const row = {
  id: "RECON:7",
  sheet: "RECON",
  rowNumber: 7,
  status: "MISMATCH" as const,
  changeIds: [],
  cells: { rowKey: 2, amount: 250, note: "" },
  current: { amount: 200 },
  messages: [
    {
      level: "INFO" as const,
      text: 'Số tiền: "200" → "250"',
      hint: "Sửa trên màn hình phiếu",
    },
  ],
};

describe("ReconciliationReviewRowDetail", () => {
  it("chưa chọn dòng: hướng dẫn bấm dòng", () => {
    render(<ReconciliationReviewRowDetail row={null} />);
    expect(screen.getByText("Bấm một dòng để xem chi tiết")).toBeTruthy();
  });

  it("hiện ô theo file, ô hệ thống, thông báo và gợi ý; ẩn ô khóa", () => {
    render(
      <ReconciliationReviewRowDetail
        row={row}
        hiddenCells={["rowKey"]}
        cellLabel={(k) => (k === "amount" ? "Số tiền" : k)}
        sheetLabel={() => "Đối chiếu"}
      />,
    );
    expect(screen.getByText("Dòng 7")).toBeTruthy();
    expect(screen.getByText("Đối chiếu")).toBeTruthy();
    expect(screen.getByText("Trên hệ thống")).toBeTruthy();
    expect(screen.getAllByText("Số tiền")).toHaveLength(2);
    expect(screen.getByText("250")).toBeTruthy();
    expect(screen.getByText("(trống)")).toBeTruthy();
    expect(screen.queryByText("rowKey")).toBeNull();
    expect(screen.getByText(/Gợi ý: Sửa trên màn hình phiếu/)).toBeTruthy();
  });
});
