import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render as rtlRender,
  screen,
  within,
} from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { ReconciliationReviewDrawer } from "./ReconciliationReviewDrawer";
import {
  REVIEW_CHANGES_MOCK,
  REVIEW_MOCK,
} from "./ReconciliationReviewDrawer.mock";

const render = (ui: React.ReactElement) =>
  rtlRender(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>,
  );

const view = {
  rowColumns: [],
  cellLabel: (key: string) => (key === "managementCode" ? "Mã dòng tiền" : key),
};

function Harness({
  onApply,
}: {
  onApply: (ids: string[]) => Promise<boolean>;
}) {
  const [selected, setSelected] = React.useState(["create:8"]);
  const [confirming, setConfirming] = React.useState(false);
  return (
    <ReconciliationReviewDrawer
      open
      onClose={() => undefined}
      review={REVIEW_MOCK}
      changes={REVIEW_CHANGES_MOCK}
      fileName="doi-chieu.xlsx"
      view={view}
      selected={selected}
      onSelectionChange={setSelected}
      canApply
      applying={false}
      confirming={confirming}
      onConfirmingChange={setConfirming}
      onApply={onApply}
    />
  );
}

describe("ReconciliationReviewDrawer", () => {
  it("dải tổng, nhóm có lỗi/cảnh báo mở sẵn, dòng cảnh báo chưa chọn", () => {
    render(<Harness onApply={vi.fn()} />);
    expect(screen.getByText("Xem trước file đối chiếu")).toBeTruthy();
    expect(screen.getByText("doi-chieu.xlsx · 4 dòng")).toBeTruthy();
    expect(screen.getByTestId("reconciliation-review-summary")).toBeTruthy();
    const rows = screen.getByTestId("reconciliation-review-rows-c1");
    expect(within(rows).getAllByText(/BNK-404/).length).toBeGreaterThan(0);
    expect(screen.getByTestId("reconciliation-review-rows-c2")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Áp dụng 1 dòng" })).toBeTruthy();
  });

  it("bấm dòng: cột phải hiện chi tiết kèm gợi ý", () => {
    render(<Harness onApply={vi.fn()} />);
    const rows = screen.getByTestId("reconciliation-review-rows-c1");
    fireEvent.click(within(rows).getAllByText(/BNK-404/)[0]);
    const detail = screen.getByTestId("reconciliation-review-row-detail");
    expect(within(detail).getByText("Dòng 9")).toBeTruthy();
    expect(within(detail).getByText("Mã dòng tiền")).toBeTruthy();
    expect(within(detail).getByText(/Gợi ý: Kiểm tra mã/)).toBeTruthy();
  });

  it("tab Lỗi chỉ còn nhóm có lỗi", () => {
    render(<Harness onApply={vi.fn()} />);
    fireEvent.click(screen.getByRole("tab", { name: /Lỗi/ }));
    expect(screen.queryByTestId("reconciliation-review-rows-c1")).toBeNull();
    expect(screen.getByTestId("reconciliation-review-rows-c2")).toBeTruthy();
  });

  it("áp dụng: hộp xác nhận rồi gọi onApply với thay đổi đã chọn", async () => {
    const onApply = vi.fn().mockResolvedValue(true);
    render(<Harness onApply={onApply} />);
    fireEvent.click(screen.getByRole("button", { name: "Áp dụng 1 dòng" }));
    expect(screen.getByText(/Ghi 1 dòng \(1 thay đổi\)/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Xác nhận|Đồng ý/ }));
    await vi.waitFor(() => expect(onApply).toHaveBeenCalledWith(["create:8"]));
  });
});
