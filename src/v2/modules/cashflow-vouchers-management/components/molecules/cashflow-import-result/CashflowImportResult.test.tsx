import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CashflowImportResult } from "./CashflowImportResult";

const result = {
  success: true,
  count: 5,
  updatedCount: 2,
  skippedCount: 1,
  importBatchId: "b1",
};

describe("CashflowImportResult", () => {
  it("hiện số tạo, cập nhật, bỏ qua", () => {
    render(
      <CashflowImportResult
        result={result}
        rolling={false}
        onRollback={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByTestId("import-created").textContent).toBe("5");
    expect(screen.getByTestId("import-updated").textContent).toBe("2");
    expect(screen.getByTestId("import-skipped").textContent).toBe("1");
  });

  it("hoàn tác phải qua hộp xác nhận", () => {
    const onRollback = vi.fn();
    render(
      <CashflowImportResult
        result={result}
        rolling={false}
        onRollback={onRollback}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /rollback|hoàn tác/i }));
    expect(onRollback).not.toHaveBeenCalled();
    const buttons = screen.getAllByRole("button", {
      name: /rollback|hoàn tác/i,
    });
    const confirm = buttons[buttons.length - 1];
    fireEvent.click(confirm);
    expect(onRollback).toHaveBeenCalledTimes(1);
  });

  it("không có lô thì không có nút hoàn tác", () => {
    render(
      <CashflowImportResult
        result={{ ...result, importBatchId: null }}
        rolling={false}
        onRollback={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(
      screen.queryByRole("button", { name: /rollback|hoàn tác/i }),
    ).toBeNull();
  });
});
