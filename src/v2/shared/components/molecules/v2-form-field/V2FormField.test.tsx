import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { V2FormField } from "./V2FormField";
import { V2FormFieldType } from "./V2FormField.type";
import { V2RadioCardLayout } from "../v2-radio-card-group/V2RadioCardGroup.type";

describe("V2FormField - Editing & Layout", () => {
  it("renders DrawerField label và required asterisk trong edit mode", () => {
    render(
      <V2FormField label="Tên đối tác" value="" required onChange={vi.fn()} />,
    );

    expect(screen.getByText("Tên đối tác")).toBeInTheDocument();
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("renders thông báo lỗi khi có prop error", () => {
    render(
      <V2FormField
        label="Mã"
        value=""
        error="Mã là bắt buộc"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText("Mã là bắt buộc")).toBeInTheDocument();
  });

  it("cho phép nhập text và tự động uppercase nếu cấu hình", () => {
    const onChange = vi.fn();
    render(<V2FormField label="Mã" value="" uppercase onChange={onChange} />);

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "hilo-01" } });
    expect(onChange).toHaveBeenCalledWith("HILO-01");
  });

  it("renders các slot prefix, suffix và action", () => {
    render(
      <V2FormField
        label="Mã"
        value="AUTO-01"
        prefixSlot={<span data-testid="prefix">PRE</span>}
        suffixSlot={<span data-testid="suffix">SUF</span>}
        actionSlot={<button data-testid="action-btn">Gen</button>}
      />,
    );

    expect(screen.getByTestId("prefix")).toBeInTheDocument();
    expect(screen.getByTestId("suffix")).toBeInTheDocument();
    expect(screen.getByTestId("action-btn")).toBeInTheDocument();
  });

  it("noWrapper không bọc DrawerField", () => {
    render(<V2FormField label="Không hiện label" value="Direct" noWrapper />);

    expect(screen.queryByText("Không hiện label")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("hỗ trợ custom render khi type là CUSTOM", () => {
    render(
      <V2FormField
        type={V2FormFieldType.CUSTOM}
        value="CustomVal"
        render={(p) => <div data-testid="custom-val">{p.value}</div>}
      />,
    );

    expect(screen.getByTestId("custom-val")).toHaveTextContent("CustomVal");
  });

  it("phân biệt rõ ràng giữa renderView và renderEdit", () => {
    const { rerender } = render(
      <V2FormField
        label="Trường tuỳ biến"
        value="Val123"
        viewing={true}
        renderView={() => <span data-testid="view-only">View Mode Val123</span>}
        renderEdit={() => (
          <input data-testid="edit-only" defaultValue="Val123" />
        )}
      />,
    );

    expect(screen.getByTestId("view-only")).toBeInTheDocument();
    expect(screen.queryByTestId("edit-only")).not.toBeInTheDocument();

    rerender(
      <V2FormField
        label="Trường tuỳ biến"
        value="Val123"
        viewing={false}
        renderView={() => <span data-testid="view-only">View Mode Val123</span>}
        renderEdit={() => (
          <input data-testid="edit-only" defaultValue="Val123" />
        )}
      />,
    );

    expect(screen.getByTestId("edit-only")).toBeInTheDocument();
    expect(screen.queryByTestId("view-only")).not.toBeInTheDocument();
  });

  it("switch chỉ có một nhãn (cạnh công tắc), vẫn giữ helper", () => {
    render(
      <V2FormField
        type={V2FormFieldType.SWITCH}
        label="Phiếu dự kiến"
        helperText="Chưa phát sinh tiền"
        value={false}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getAllByText("Phiếu dự kiến")).toHaveLength(1);
    expect(screen.getByRole("switch")).toBeInTheDocument();
    expect(screen.getByText("Chưa phát sinh tiền")).toBeInTheDocument();
  });

  it("radio truyền optionsLayout inline xuống nhóm lựa chọn", () => {
    render(
      <V2FormField
        type={V2FormFieldType.RADIO}
        name="voucherType"
        label="Loại phiếu"
        optionsLayout={V2RadioCardLayout.INLINE}
        options={[
          { value: "RECEIPT", label: "Thu" },
          { value: "PAYMENT", label: "Chi" },
        ]}
        value="RECEIPT"
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("radiogroup").className).toContain("flex-wrap");
  });
});
