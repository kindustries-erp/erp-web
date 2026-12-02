import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  caseDetail,
  caseLine,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseEntryDraft } from "../garageCaseEntryDraft.helper";
import { GarageCaseEntryView } from "./GarageCaseEntryView";

const record = caseDetail({
  diagnosis: "Kèn yếu",
  overriddenFields: ["diagnosis"],
  services: [caseLine({ id: "a", overriddenFields: ["quantity"] })],
});

describe("GarageCaseEntryView", () => {
  it("hiện hai section thông tin phiếu và hạng mục", () => {
    render(<GarageCaseEntryView record={record} />);
    expect(screen.getByText("Thông tin phiếu")).toBeTruthy();
    expect(screen.getByText("Hạng mục")).toBeTruthy();
    expect(screen.getByText("Kèn yếu")).toBeTruthy();
  });

  it("về KGara theo field và theo dòng", () => {
    const onRevert = vi.fn();
    render(<GarageCaseEntryView record={record} onRevert={onRevert} />);
    fireEvent.click(
      screen.getByRole("button", { name: "Về giá trị KGara: Chẩn đoán" }),
    );
    expect(onRevert).toHaveBeenCalledWith({ fields: ["diagnosis"] });
    fireEvent.click(screen.getByRole("button", { name: "Về giá trị KGara 1" }));
    expect(onRevert).toHaveBeenCalledWith({ lineId: "a" });
  });

  it("có form thì chuyển sang ô nhập, thêm dòng gọi onAddLine", () => {
    const form = {
      draft: createGarageCaseEntryDraft(record),
      errors: null,
      onHeaderChange: vi.fn(),
      onLinesChange: vi.fn(),
      onAddLine: vi.fn(),
    };
    render(<GarageCaseEntryView record={record} form={form} />);
    expect(screen.getByLabelText("Chẩn đoán")).toBeTruthy();
    fireEvent.click(screen.getByText("Thêm phụ tùng"));
    expect(form.onAddLine).toHaveBeenCalledWith("PT");
  });
});
