import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryHeader } from "./GarageCaseEntryHeader";

const record = caseDetail({ diagnosis: "Kèn yếu" });

describe("GarageCaseEntryHeader", () => {
  it("chế độ xem hiện giá trị đang lưu, không có ô nhập", () => {
    render(<GarageCaseEntryHeader record={record} />);
    expect(screen.getByText("51A-123.45")).toBeTruthy();
    expect(screen.getByText("Kèn yếu")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("field sửa đè có dấu và nút về KGara", () => {
    const onRevert = vi.fn();
    render(
      <GarageCaseEntryHeader
        record={{ ...record, overriddenFields: ["diagnosis"] }}
        onRevert={onRevert}
      />,
    );
    expect(screen.getByText("Đã sửa ở ERP")).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Về giá trị KGara: Chẩn đoán" }),
    );
    expect(onRevert).toHaveBeenCalledWith("diagnosis");
  });

  it("chế độ sửa: gõ vào ô thì trả bản nháp mới, ô lỗi báo đỏ", () => {
    const onChange = vi.fn();
    const draft = createGarageCaseHeaderDraft(record);
    render(
      <GarageCaseEntryHeader
        record={record}
        draft={draft}
        errors={["licensePlate"]}
        onChange={onChange}
      />,
    );
    fireEvent.change(screen.getByLabelText("Chẩn đoán"), {
      target: { value: "Thay kèn" },
    });
    expect(onChange).toHaveBeenCalledWith({ ...draft, diagnosis: "Thay kèn" });
    expect(screen.getByText("Bắt buộc nhập")).toBeTruthy();
  });

  it("phiếu KGara khóa ô mã khách", () => {
    const sync = { ...record, origin: "KGARA_SYNC" as const };
    render(
      <GarageCaseEntryHeader
        record={sync}
        draft={createGarageCaseHeaderDraft(sync)}
        onChange={vi.fn()}
      />,
    );
    expect(
      (screen.getByLabelText("Mã khách hàng") as HTMLInputElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByLabelText("Khách hàng") as HTMLInputElement).disabled,
    ).toBe(false);
  });
});
