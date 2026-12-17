import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../vehicle-receptions.locale";
import { toChecklistDraft } from "../../../domain/rules/receptionChecklist.rule";
import { CheckResult } from "../../../domain/types/vehicleReception.types";
import { checkSections } from "../../../test/vehicleReception.fixtures";
import { ReceptionChecklist } from "./ReceptionChecklist";

const sections = checkSections();

describe("ReceptionChecklist", () => {
  it("hiện tiến độ, số NG, ghi chú NG và ô Khác… của khối", () => {
    render(
      <ReceptionChecklist
        sections={sections}
        draft={toChecklistDraft(sections)}
        onChange={vi.fn()}
        editable
        showSectionNotes
      />,
    );
    expect(screen.getByText("Đã kiểm 2/3")).toBeInTheDocument();
    expect(screen.getByText("1 NG")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Không lạnh")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Ghế rách nhẹ")).toBeInTheDocument();
  });

  it("chọn kết quả gửi bản nháp mới theo mã hạng mục", () => {
    const onChange = vi.fn();
    render(
      <ReceptionChecklist
        sections={sections}
        draft={toChecklistDraft(sections)}
        onChange={onChange}
        editable
      />,
    );
    const row = screen.getByTestId("check-item-RADIO");
    fireEvent.click(row.querySelector('[role="radio"]') as HTMLElement);
    expect(onChange.mock.calls[0][0].items.RADIO).toEqual({
      result: CheckResult.OK,
      note: "",
    });
  });

  it("NG bắt buộc ảnh thì có nút thêm ảnh cho hạng mục", () => {
    const onAdd = vi.fn();
    render(
      <ReceptionChecklist
        sections={sections}
        draft={toChecklistDraft(sections)}
        onChange={vi.fn()}
        editable
        onAddItemPhoto={onAdd}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Cần ảnh khi NG/ }));
    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({ itemCode: "AIR_CONDITIONER" }),
    );
  });

  it("chỉ xem thì khóa nút và báo đã khóa", () => {
    render(
      <ReceptionChecklist
        sections={sections}
        draft={toChecklistDraft(sections)}
        editable={false}
      />,
    );
    expect(screen.getByText("Lần kiểm này đã khóa")).toBeInTheDocument();
    screen.getAllByRole("radio").forEach((b) => expect(b).toBeDisabled());
  });
});
