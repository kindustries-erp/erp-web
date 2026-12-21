import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../cashflowManagement.locale";
import { CashflowImportFileList } from "./CashflowImportFileList";

const files = [new File(["a"], "a.xlsx"), new File(["bc"], "b.csv")];

describe("CashflowImportFileList", () => {
  it("xem đúng tệp, bỏ đúng vị trí", () => {
    const onPreview = vi.fn();
    const onRemove = vi.fn();
    render(
      <CashflowImportFileList
        files={files}
        onPreview={onPreview}
        onRemove={onRemove}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Xem tệp b.csv" }));
    expect(onPreview).toHaveBeenCalledWith(files[1]);
    fireEvent.click(screen.getByRole("button", { name: "Bỏ tệp b.csv" }));
    expect(onRemove).toHaveBeenCalledWith(1);
  });

  it("đang kiểm tra thì không bỏ được tệp, vẫn xem được", () => {
    render(
      <CashflowImportFileList
        files={files}
        disabled
        onPreview={vi.fn()}
        onRemove={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Bỏ tệp a.xlsx" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Xem tệp a.xlsx" }),
    ).toBeEnabled();
  });
});
