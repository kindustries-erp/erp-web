import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../garageCases.locale";
import { CasesGarageDrawer } from "./CasesGarageDrawer";
import type { GarageCaseDrawerProps } from "./CasesGarageDrawer.type";

const base = (
  overrides: Partial<GarageCaseDrawerProps> = {},
): GarageCaseDrawerProps => ({
  open: true,
  onClose: vi.fn(),
  createMode: true,
  title: "Phiếu dịch vụ mới",
  saveLabel: "Lưu",
  cancelLabel: "Hủy",
  edit: {
    editing: true,
    dirty: false,
    saving: false,
    onCancel: vi.fn(),
    onSave: vi.fn(),
  },
  panels: { entry: <p>nhap-lieu</p> },
  ...overrides,
});

describe("CasesGarageDrawer - nút thêm ở chân drawer", () => {
  it("đang nhập: hiện nút thêm cùng Hủy, Lưu và gọi onClick khi bấm", () => {
    const onClick = vi.fn();
    render(
      <CasesGarageDrawer
        {...base({ extraActions: [{ label: "Thêm mã hàng", onClick }] })}
      />,
    );
    expect(screen.getByRole("button", { name: "Hủy" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Thêm mã hàng" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("chỉ xem (không sửa) thì không hiện nút thêm", () => {
    render(
      <CasesGarageDrawer
        {...base({
          createMode: false,
          caseRecord: {
            caseCode: "PDV-01",
            status: "QUOTED",
            statusName: "Kết thúc",
          },
          edit: {
            editing: false,
            dirty: false,
            saving: false,
            onStart: vi.fn(),
            onCancel: vi.fn(),
            onSave: vi.fn(),
          },
          extraActions: [{ label: "Thêm mã hàng", onClick: vi.fn() }],
        })}
      />,
    );
    expect(screen.queryByRole("button", { name: "Thêm mã hàng" })).toBeNull();
  });
});
