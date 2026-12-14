import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  caseDetail,
  caseLine,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createEmptyGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryInvoice } from "./GarageCaseEntryInvoice";

const box = () => screen.getByRole("checkbox", { name: "Xuất hóa đơn" });

describe("GarageCaseEntryInvoice", () => {
  it("xem: hiện Có/Không theo phiếu, không có ô tick", () => {
    render(
      <GarageCaseEntryInvoice
        record={caseDetail({ services: [caseLine({ taxRate: 8 })] })}
      />,
    );
    expect(screen.getByTestId("garage-case-entry-invoice")).toHaveTextContent(
      "Xuất hóa đơnCó",
    );
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("sửa: bấm thì đổi wantsInvoice trong nháp", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseEntryInvoice
        record={caseDetail()}
        draft={createEmptyGarageCaseQuoteDraft()}
        onChange={onChange}
      />,
    );
    expect(box()).not.toBeChecked();
    fireEvent.click(box());
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ wantsInvoice: true }),
    );
  });
});
