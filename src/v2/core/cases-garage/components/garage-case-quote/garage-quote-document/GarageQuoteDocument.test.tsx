import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import { GarageQuoteLetterhead } from "../garage-quote-letterhead";
import { caseDetail, caseLine } from "../mocks/garageQuote.fixture";
import { GarageQuoteDocument } from "./GarageQuoteDocument";

describe("GarageQuoteDocument", () => {
  it("hiện số phiếu, khách kèm tài khoản KGara, xe, km và 4 ô chữ ký", () => {
    const { container } = render(
      <GarageQuoteDocument
        record={caseDetail({
          caseCode: "PDV-01",
          accountKey: "OJ",
          customerCode: "KH001",
        })}
      />,
    );
    expect(container).toHaveTextContent("PDV-01");
    expect(screen.getByText("KH001 (OJ)")).toBeTruthy();
    expect(screen.getByText("12 Nguyễn Văn Linh, Quận 7")).toBeTruthy();
    expect(screen.getByText("103.942 km")).toBeTruthy();
    expect(screen.getAllByText(/Ký, ghi rõ họ tên|Signature/)).toHaveLength(4);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("phiếu không có đầu báo giá thì ô trống là —, không ghi 0 km", () => {
    const { container } = render(
      <GarageQuoteDocument record={caseDetail({ quoteDetail: null })} />,
    );
    expect(container).not.toHaveTextContent("0 km");
    expect(screen.getAllByText("—").length).toBeGreaterThan(4);
  });

  it("hiện hai bảng hạng mục từ dòng của phiếu", () => {
    render(
      <GarageQuoteDocument
        record={caseDetail({
          services: [
            caseLine({ description: "Lọc gió" }),
            caseLine({
              id: "2",
              productTypeCode: "DV",
              description: "Công thay",
            }),
          ],
        })}
      />,
    );
    expect(screen.getByTestId("garage-quote-parts")).toHaveTextContent(
      "Lọc gió",
    );
    expect(screen.getByTestId("garage-quote-services")).toHaveTextContent(
      "Công thay",
    );
  });

  it("đầu công ty chỉ hiện dòng đã khai báo, thiếu tên thì ẩn cả khối", () => {
    const { container, rerender } = render(
      <GarageQuoteLetterhead
        companyName="Công ty A"
        address="1 Đường B"
        phone=" "
        logoUrl="https://example.test/logo.png"
      />,
    );
    expect(container).toHaveTextContent("1 Đường B");
    expect(container).not.toHaveTextContent(/Điện thoại|Phone/);
    expect(screen.getByRole("img", { name: "Công ty A" })).toBeTruthy();
    rerender(<GarageQuoteLetterhead companyName="  " address="1 Đường B" />);
    expect(screen.queryByTestId("garage-quote-letterhead")).toBeNull();
  });
});
