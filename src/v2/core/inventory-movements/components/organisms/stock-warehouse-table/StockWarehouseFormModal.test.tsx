import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2Button } from "@/v2/shared/components";
import { stockWarehouseFixtures } from "../../../stockWarehouse.fixture";
import {
  StockWarehouseFormModal,
  type StockWarehouseFormModalProps,
} from "./StockWarehouseFormModal";

const renderModal = (props: Partial<StockWarehouseFormModalProps> = {}) => {
  const onSubmit = vi.fn();
  render(
    <StockWarehouseFormModal
      open
      row={null}
      onClose={vi.fn()}
      onSubmit={onSubmit}
      renderBranch={(_value, onChange) => (
        <V2Button onClick={() => onChange("b1", "Phú Quốc")}>
          Chọn Phú Quốc
        </V2Button>
      )}
      {...props}
    />,
  );
  return onSubmit;
};
const save = () => fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

describe("StockWarehouseFormModal", () => {
  it("thiếu chi nhánh thì báo lỗi, không gửi", () => {
    const onSubmit = renderModal();
    save();
    expect(screen.getByText("Chọn chi nhánh")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("thêm kho xưởng gửi mã viết hoa kèm chi nhánh", () => {
    const onSubmit = renderModal();
    fireEvent.click(screen.getByText("Chọn Phú Quốc"));
    const [code, name] = screen.getAllByRole("textbox");
    fireEvent.change(code, { target: { value: "kx2" } });
    fireEvent.change(name, { target: { value: "Kho xưởng 2" } });
    save();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        branchId: "b1",
        code: "KX2",
        name: "Kho xưởng 2",
        purpose: "WORKSHOP",
        isActive: true,
      }),
    );
  });

  it("sửa kho không cho đổi chi nhánh", () => {
    const onSubmit = renderModal({ row: stockWarehouseFixtures[0] });
    expect(screen.queryByText("Chọn Phú Quốc")).toBeNull();
    expect(screen.getByText("Phú Quốc")).toBeTruthy();
    save();
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty("branchId");
  });
});
