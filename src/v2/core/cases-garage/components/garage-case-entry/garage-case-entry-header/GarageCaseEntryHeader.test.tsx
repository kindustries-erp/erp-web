import type * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render as rtlRender, screen } from "@testing-library/react";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryHeader } from "./GarageCaseEntryHeader";

vi.mock("@/v2/core/garage-customers/api/garageCustomersApi", async (orig) => ({
  ...(await orig<object>()),
  garageCustomersApi: {
    suggest: vi.fn().mockResolvedValue([]),
    lookup: vi.fn().mockResolvedValue(null),
  },
}));

const render = (ui: React.ReactElement) =>
  rtlRender(ui, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  });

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

  it("ô SĐT có +84; gõ số khác thì bỏ khách và mã khách đang gắn", () => {
    const onChange = vi.fn();
    const linked = { ...record, customerId: "g1" };
    const draft = createGarageCaseHeaderDraft(linked);
    render(
      <GarageCaseEntryHeader
        record={linked}
        draft={draft}
        onChange={onChange}
      />,
    );
    expect(screen.getByText("+84")).toBeTruthy();
    fireEvent.change(screen.getByDisplayValue("912345678"), {
      target: { value: "0987654321" },
    });
    expect(onChange).toHaveBeenCalledWith({
      ...draft,
      customerPhone: "987654321",
      customerId: "",
      customerCode: "",
    });
  });

  it("chế độ xem hiện SĐT dạng +84", () => {
    render(<GarageCaseEntryHeader record={record} />);
    expect(screen.getByText("+84 912 345 678")).toBeTruthy();
  });

  it("biển số, SĐT, tên khách đứng đầu; hiển thị trực tiếp các trường khác", () => {
    render(
      <GarageCaseEntryHeader
        record={record}
        draft={createGarageCaseHeaderDraft(record)}
        onChange={vi.fn()}
      />,
    );
    const labels = screen
      .getAllByText(/^(Biển số xe|Khách hàng|Số điện thoại)\*?$/)
      .map((el) => el.textContent?.replace("*", ""));
    expect(labels.slice(0, 3)).toEqual([
      "Biển số xe",
      "Số điện thoại",
      "Khách hàng",
    ]);
    expect(screen.getByLabelText("Chẩn đoán")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Thông tin khác/ })).toBeNull();
  });

  it("ô lỗi nằm trong thông tin khác thì tự mở", () => {
    render(
      <GarageCaseEntryHeader
        record={record}
        draft={{ ...createGarageCaseHeaderDraft(record), manufactureYear: "1" }}
        errors={["manufactureYear"]}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Năm sản xuất")).toBeTruthy();
  });

  it("section Thông tin xe: Biển số xe, Số khung, Số máy cùng hàng 1 rồi tới Hãng xe, Dòng xe, Năm sản xuất", () => {
    const excludeKeys = new Set([
      "customerPhone",
      "customerName",
      "customerCode",
      "voucherCustomerName",
      "payerName",
      "requestDescription",
      "advisorName",
      "issuedAt",
      "receivedAt",
      "startedAt",
      "expectedCompletionAt",
      "completedAt",
      "deliveredAt",
    ] as const);
    const { container } = render(
      <GarageCaseEntryHeader record={record} excludeKeys={excludeKeys} />,
    );
    const labels = Array.from(container.querySelectorAll("label")).map((el) =>
      el.textContent?.trim(),
    );
    expect(labels.slice(0, 6)).toEqual([
      "Biển số xe",
      "Số khung",
      "Số máy",
      "Hãng xe",
      "Dòng xe",
      "Năm sản xuất",
    ]);
    expect(labels[labels.length - 1]).toBe("Chẩn đoán");
  });
});
