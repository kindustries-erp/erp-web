import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { sampleGrid } from "../../../test/attendance.data";
import "../../../attendance.locale";
import { AttendanceMemberList } from "./AttendanceMemberList";

const show = (editable: boolean) => {
  const onSaveCell = vi.fn();
  render(
    <AttendanceMemberList
      grid={sampleGrid()}
      editable={editable}
      saving={false}
      onSaveCell={onSaveCell}
    />,
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Xem công của Nguyễn Văn An" }),
  );
  return onSaveCell;
};

describe("AttendanceMemberList", () => {
  it("mở lịch tháng, chọn ngày rồi chấm", () => {
    const onSaveCell = show(true);
    fireEvent.click(
      screen.getByRole("button", { name: "Nguyễn Văn An, ngày 4: chưa chấm" }),
    );
    fireEvent.click(
      within(screen.getByTestId("attendance-cell-editor")).getByRole("button", {
        name: /Đủ công/,
      }),
    );
    expect(onSaveCell).toHaveBeenCalledWith(
      "nv1",
      4,
      { code: "X", overtimeHours: 0 },
      expect.any(Function),
    );
  });

  it("bảng đã chốt: xem được lịch, không chấm được", () => {
    show(false);
    expect(
      screen.getByRole("button", { name: "Nguyễn Văn An, ngày 2: X+2" }),
    ).toBeDisabled();
    expect(screen.queryByTestId("attendance-cell-editor")).toBeNull();
  });
});
