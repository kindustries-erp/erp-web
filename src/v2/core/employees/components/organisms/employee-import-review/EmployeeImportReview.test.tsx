import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmployeeImportReview } from "./EmployeeImportReview";
import { reviewPreviewFixture } from "./reviewFixtures";

const t = (_key: string, fallback?: string) => fallback ?? _key;

function setup(skippedRows: number[] = []) {
  const actions = {
    editCell: vi.fn(),
    setSkipped: vi.fn(),
    cellValue: vi.fn(() => undefined),
  };
  render(
    <EmployeeImportReview
      preview={reviewPreviewFixture}
      t={t}
      skippedRows={skippedRows}
      rowNames={{ 99: "Người Đã Bỏ" }}
      branchOptions={[]}
      {...actions}
    />,
  );
  return actions;
}

describe("EmployeeImportReview", () => {
  it("tóm tắt và khu Cần xử lý chỉ chứa lỗi chặn, gom theo người", () => {
    const actions = setup();
    expect(screen.getByText(/134 người sẵn sàng import/)).toBeTruthy();
    expect(screen.getByText(/1 dòng cần xử lý/)).toBeTruthy();
    const card = screen.getByTestId("import-error-row-131");
    expect(card.textContent).toContain("Dòng 131 · Trần Đình Thu");
    const input = screen.getByDisplayValue("083093007232");
    fireEvent.change(input, { target: { value: "083093007299" } });
    fireEvent.blur(input);
    expect(actions.editCell).toHaveBeenCalledWith(
      131,
      "nationalId",
      "083093007299",
    );
    fireEvent.click(screen.getByRole("button", { name: "Bỏ qua dòng này" }));
    expect(actions.setSkipped).toHaveBeenCalledWith([131], true);
  });

  it("cảnh báo gom theo cột, nhóm đông lên trước, mở nhóm mới thấy từng người", () => {
    const actions = setup();
    const groups = screen.getAllByTestId(/import-warning-group-/);
    expect(groups.map((g) => g.getAttribute("data-testid"))).toEqual([
      "import-warning-group-nationalId",
      "import-warning-group-leaveDate",
    ]);
    expect(groups[0].textContent).toContain("2 người");
    expect(screen.queryByText(/Trần Bích Thu/)).toBeNull();
    fireEvent.click(
      groups[0].querySelector("button[aria-expanded]") as HTMLElement,
    );
    expect(screen.getByText(/Dòng 48 · Trần Bích Thu/)).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Bỏ qua" })[0]);
    expect(actions.setSkipped).toHaveBeenCalledWith([48], true);
  });

  it("khu Đã bỏ qua hiện tên đã nhớ và Hoàn tác", () => {
    const actions = setup([99]);
    const list = screen.getByTestId("import-skipped-list");
    expect(list.textContent).toContain("Dòng 99 · Người Đã Bỏ");
    fireEvent.click(screen.getByRole("button", { name: "Hoàn tác" }));
    expect(actions.setSkipped).toHaveBeenCalledWith([99], false);
  });
});
