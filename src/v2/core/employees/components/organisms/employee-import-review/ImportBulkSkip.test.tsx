import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmployeeImportReview } from "./EmployeeImportReview";
import { reviewPreviewFixture, reviewTwoErrorsFixture } from "./reviewFixtures";

const t = (_key: string, fallback?: string) => fallback ?? _key;

function setup(preview = reviewTwoErrorsFixture) {
  const setSkipped = vi.fn();
  render(
    <EmployeeImportReview
      preview={preview}
      t={t}
      skippedRows={[]}
      rowNames={{}}
      branchOptions={[]}
      editCell={vi.fn()}
      cellValue={() => undefined}
      setSkipped={setSkipped}
    />,
  );
  return setSkipped;
}

describe("Bỏ qua nhiều dòng", () => {
  it("khu Cần xử lý: chọn tất cả rồi bỏ qua một lần", () => {
    const setSkipped = setup();
    const bar = screen.getAllByTestId("import-bulk-skip-bar")[0];
    fireEvent.click(within(bar).getByRole("checkbox", { name: "Chọn tất cả" }));
    expect(within(bar).getByText("Đã chọn 2")).toBeTruthy();
    fireEvent.click(
      within(bar).getByRole("button", { name: "Bỏ qua 2 người" }),
    );
    expect(setSkipped).toHaveBeenCalledWith([131, 132], true);
    expect(within(bar).queryByRole("button", { name: /Bỏ qua/ })).toBeNull();
  });

  it("khu Cần xử lý: chọn một thẻ thì ô chọn tất cả ở trạng thái một phần", () => {
    setup();
    const card = screen.getByTestId("import-error-row-132");
    fireEvent.click(
      within(card).getByRole("checkbox", { name: "Chọn dòng 132" }),
    );
    const all = within(
      screen.getAllByTestId("import-bulk-skip-bar")[0],
    ).getByRole("checkbox", { name: "Chọn tất cả" });
    expect(all.getAttribute("data-state")).toBe("indeterminate");
  });

  it("khu Cần xử lý chỉ có 1 người thì không hiện thanh chọn nhiều", () => {
    setup(reviewPreviewFixture);
    expect(screen.queryAllByTestId("import-bulk-skip-bar")).toHaveLength(0);
  });

  it("nhóm cảnh báo: chọn vài dòng rồi bỏ qua đúng các dòng đó", () => {
    const setSkipped = setup(reviewPreviewFixture);
    const group = screen.getByTestId("import-warning-group-nationalId");
    fireEvent.click(
      group.querySelector("button[aria-expanded]") as HTMLElement,
    );
    fireEvent.click(
      within(group).getByRole("checkbox", { name: "Chọn dòng 48" }),
    );
    fireEvent.click(
      within(group).getByRole("checkbox", { name: "Chọn dòng 50" }),
    );
    for (const n of [48, 50])
      expect(
        within(group)
          .getByRole("checkbox", { name: `Chọn dòng ${n}` })
          .getAttribute("data-state"),
      ).toBe("checked");
    fireEvent.click(
      within(group).getByRole("button", { name: "Bỏ qua 2 người" }),
    );
    expect(setSkipped).toHaveBeenCalledWith([48, 50], true);
  });

  it("nhóm cảnh báo: Bỏ chọn xóa lựa chọn, không gọi bỏ qua", () => {
    const setSkipped = setup(reviewPreviewFixture);
    const group = screen.getByTestId("import-warning-group-nationalId");
    fireEvent.click(
      group.querySelector("button[aria-expanded]") as HTMLElement,
    );
    fireEvent.click(
      within(group).getByRole("checkbox", { name: "Chọn tất cả" }),
    );
    fireEvent.click(within(group).getByRole("button", { name: "Bỏ chọn" }));
    expect(within(group).queryByText(/Đã chọn/)).toBeNull();
    expect(setSkipped).not.toHaveBeenCalled();
  });
});
