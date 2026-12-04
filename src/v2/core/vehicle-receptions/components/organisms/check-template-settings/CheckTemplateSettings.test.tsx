import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../vehicle-receptions.locale";
import {
  CheckResultType,
  CheckTemplateKind,
  type CheckTemplateTree,
} from "../../../domain/types/vehicleReception.types";
import { angle } from "../../../test/vehicleReception.fixtures";
import { CheckTemplateFormModal } from "./CheckTemplateFormModal";
import { CheckTemplateSettings } from "./CheckTemplateSettings";

const item = (code: string, name: string) =>
  angle({
    id: code,
    code,
    name,
    kind: CheckTemplateKind.ITEM,
    parentId: "s1",
    isSystem: false,
  });

const tree: CheckTemplateTree = {
  sections: [
    {
      ...angle({
        id: "s1",
        code: "INTERIOR",
        name: "Kiểm tra nội thất",
        kind: CheckTemplateKind.SECTION,
        resultType: CheckResultType.OK_NG,
      }),
      items: [item("AC", "Máy lạnh"), item("RADIO", "Radio")],
    },
  ],
  photoAngles: [angle()],
};

const handlers = () => ({
  onAddSection: vi.fn(),
  onAddItem: vi.fn(),
  onAddAngle: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onMove: vi.fn(),
});

describe("CheckTemplateSettings", () => {
  it("dời hạng mục trong cùng khối; dòng đầu không lên được", () => {
    const h = handlers();
    render(<CheckTemplateSettings tree={tree} {...h} />);
    expect(screen.getByRole("button", { name: "Lên Máy lạnh" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Xuống Máy lạnh" }));
    expect(h.onMove).toHaveBeenCalledWith(
      expect.objectContaining({ code: "AC" }),
      tree.sections[0].items,
      1,
    );
  });

  it("dòng mặc định của hệ thống không có nút xóa; thêm hạng mục theo khối", () => {
    const h = handlers();
    render(<CheckTemplateSettings tree={tree} {...h} />);
    expect(
      screen.queryByRole("button", { name: "Xóa Kiểm tra nội thất" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xóa Radio" }));
    expect(h.onDelete).toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("add-item-INTERIOR"));
    expect(h.onAddItem).toHaveBeenCalledWith(tree.sections[0]);
  });
});

describe("CheckTemplateFormModal", () => {
  it("gợi ý mã từ tên rồi gửi form", () => {
    const onSubmit = vi.fn();
    render(
      <CheckTemplateFormModal
        open
        kind={CheckTemplateKind.PHOTO_ANGLE}
        onSubmit={onSubmit}
        onClose={vi.fn()}
      />,
    );
    fireEvent.change(screen.getAllByRole("textbox")[0], {
      target: { value: "Đuôi xe" },
    });
    fireEvent.click(screen.getByTestId("template-form-save"));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ code: "DUOI_XE", name: "Đuôi xe" }),
    );
  });
});
