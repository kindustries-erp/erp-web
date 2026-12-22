import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { GarageCustomerRecord } from "@/v2/core/garage-customers";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import {
  fillGarageCaseInsurerHeader,
  GarageCaseEntryInsurer,
} from "./GarageCaseEntryInsurer";

vi.mock("./GarageCaseInsurerSelect", () => ({
  GarageCaseInsurerSelect: ({
    onPick,
  }: {
    onPick: (c: GarageCustomerRecord) => void;
  }) => (
    <button
      type="button"
      onClick={() =>
        onPick({
          id: "i1",
          name: "Bảo Việt Hà Nội",
          taxCode: "0100111222",
          address: "8 Lê Thái Tổ",
        } as GarageCustomerRecord)
      }
    >
      chọn BH
    </button>
  ),
}));

const native = caseDetail({ origin: "NATIVE" });
const insured = caseDetail({
  origin: "NATIVE",
  quoteDetail: quoteDetail({
    isInsuranceVehicle: true,
    insurerName: "Bảo Việt Hà Nội",
  }),
});

const formOf = (
  record: typeof native,
  errors: { quote: readonly "insurerName"[] } | null = null,
) => ({
  draft: {
    header: createGarageCaseHeaderDraft(record),
    quote: createGarageCaseQuoteDraft(record),
  },
  errors,
  onHeaderChange: vi.fn(),
  onQuoteChange: vi.fn(),
});

describe("GarageCaseEntryInsurer", () => {
  it("nhóm Bảo hiểm: bật Xe bảo hiểm thì bật luôn xuất hóa đơn", () => {
    const form = formOf(native);
    render(<GarageCaseEntryInsurer record={native} form={form} />);
    expect(screen.getByTestId("garage-case-entry-insurer")).toBeTruthy();
    expect(screen.queryByText("Bên bảo hiểm")).toBeNull();
    fireEvent.click(screen.getByRole("switch", { name: "Xe bảo hiểm" }));
    expect(form.onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({ isInsuranceVehicle: true, wantsInvoice: true }),
    );
  });

  it("xe bảo hiểm: Bên bảo hiểm bắt buộc; chọn thì điền tên và MST/địa chỉ còn trống", () => {
    const form = formOf(insured, { quote: ["insurerName"] });
    form.draft.quote = { ...form.draft.quote, insurerName: "" };
    render(<GarageCaseEntryInsurer record={insured} form={form} />);
    expect(screen.getByText("Bắt buộc nhập")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "chọn BH" }));
    expect(form.onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({ insurerName: "Bảo Việt Hà Nội" }),
    );
    expect(form.onHeaderChange).toHaveBeenCalledWith(
      expect.objectContaining({
        insurerTaxCode: "0100111222",
        insurerAddress: "8 Lê Thái Tổ",
      }),
    );
  });

  it("đã có tên thì không còn báo Bắt buộc nhập dù lỗi từ lần Lưu trước", () => {
    const form = formOf(insured, { quote: ["insurerName"] });
    form.draft.quote = { ...form.draft.quote, insurerName: "Bảo Việt" };
    render(<GarageCaseEntryInsurer record={insured} form={form} />);
    expect(screen.queryByText("Bắt buộc nhập")).toBeNull();
  });

  it("chế độ xem: hiện Có và tên bên bảo hiểm", () => {
    render(<GarageCaseEntryInsurer record={insured} />);
    expect(screen.getByText("Có")).toBeTruthy();
    expect(screen.getByText("Bảo Việt Hà Nội")).toBeTruthy();
  });

  it("MST/địa chỉ bảo hiểm đã nhập thì giữ nguyên", () => {
    const header = {
      ...createGarageCaseHeaderDraft(native),
      insurerTaxCode: "999",
      insurerAddress: "Cũ",
    };
    expect(
      fillGarageCaseInsurerHeader(header, { taxCode: "1", address: "Mới" }),
    ).toMatchObject({ insurerTaxCode: "999", insurerAddress: "Cũ" });
  });
});
