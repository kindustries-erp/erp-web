import { describe, expect, it, vi } from "vitest";
import type { GarageCaseInvoiceLinesState } from "../hooks/useGarageCaseInvoiceLines";
import { invoiceLinesEdit } from "./GarageCaseDetailDrawer.helper";

const entry = (editing = false, dirty = false) => ({
  editing,
  dirty,
  saving: false,
  onStart: vi.fn(),
  onCancel: vi.fn(),
  onSave: vi.fn(),
});
const lines = (section: {
  dirty: boolean;
  saveBlocked?: boolean;
  saving?: boolean;
}) =>
  ({
    section: {
      saving: false,
      saveBlocked: false,
      onSave: vi.fn(),
      onReset: vi.fn(),
      ...section,
    },
  }) as unknown as GarageCaseInvoiceLinesState;

describe("invoiceLinesEdit", () => {
  it("bảng hóa đơn chưa đổi: chân drawer ở chế độ xem, Lưu khóa", () => {
    const edit = invoiceLinesEdit(entry(), lines({ dirty: false }));
    expect(edit).toMatchObject({
      editing: false,
      dirty: false,
      saveDisabled: true,
    });
  });

  it("bảng hóa đơn đã đổi: Lưu gọi lưu dịch vụ hóa đơn, Hủy gọi hoàn tác", () => {
    const state = lines({ dirty: true });
    const base = entry();
    const edit = invoiceLinesEdit(base, state);
    expect(edit).toMatchObject({
      editing: true,
      dirty: true,
      saveDisabled: false,
    });
    edit.onSave();
    edit.onCancel();
    expect(state.section.onSave).toHaveBeenCalled();
    expect(state.section.onReset).toHaveBeenCalled();
    expect(base.onSave).not.toHaveBeenCalled();
    expect(base.onCancel).not.toHaveBeenCalled();
  });

  it("lệch tổng thì khóa Lưu", () => {
    const edit = invoiceLinesEdit(
      entry(),
      lines({ dirty: true, saveBlocked: true }),
    );
    expect(edit.saveDisabled).toBe(true);
  });

  it("đang sửa phiếu, bảng hóa đơn chưa đổi: vẫn giữ trạng thái sửa, Hủy thoát sửa phiếu", () => {
    const base = entry(true, true);
    const edit = invoiceLinesEdit(base, lines({ dirty: false }));
    expect(edit).toMatchObject({
      editing: true,
      dirty: true,
      saveDisabled: true,
    });
    edit.onCancel();
    expect(base.onCancel).toHaveBeenCalled();
  });
});
