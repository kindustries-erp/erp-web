import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CasePayableNotes } from "./CasePayableNotes";
import { SupplierExcessNote } from "../supplier-excess-note";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
}));

describe("ghi chú phải trả", () => {
  it("chỉ hiện các khoản lớn hơn 0", () => {
    render(
      <CasePayableNotes
        adjustment={{
          commissionPaid: 150_000,
          supplierExcess: 0,
          generalCommission: 9_302_000,
        }}
      />,
    );
    expect(screen.getByText(/Hoa hồng đã trả/)).toBeInTheDocument();
    expect(screen.getByText(/HH chung/)).toBeInTheDocument();
    expect(screen.queryByText(/Chi vượt phần NCC/)).toBeNull();
  });

  it("không có khoản nào thì không hiện gì", () => {
    const { container } = render(
      <CasePayableNotes
        adjustment={{
          commissionPaid: 0,
          supplierExcess: 0,
          generalCommission: 0,
        }}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("chi vượt NCC: hiện số tiền, bằng 0 thì ẩn", () => {
    const { rerender, container } = render(
      <SupplierExcessNote amount="377400" />,
    );
    expect(container.textContent).toContain("377.400");
    rerender(<SupplierExcessNote amount={0} />);
    expect(container).toBeEmptyDOMElement();
  });
});
