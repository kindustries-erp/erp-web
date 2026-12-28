import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { PRINT_FLOW_CSS } from "@/v2/shared/constants";
import "../../../vehicle-receptions.locale";
import {
  CheckResult,
  CheckResultType,
} from "../../../domain/types/vehicleReception.types";
import {
  checkSections,
  receptionDetail,
} from "../../../test/vehicleReception.fixtures";
import { ReceptionPrintSheet } from "./ReceptionPrintSheet";

describe("ReceptionPrintSheet (mẫu Excel)", () => {
  it("in đầu phiếu, đánh dấu ✓ đúng cột, hình xe, ảnh và dòng ký", () => {
    render(
      <ReceptionPrintSheet
        detail={receptionDetail({ caseCode: "VV-031226-007" })}
        photoSrcs={{ p1: "blob:1" }}
        companyName="Garage Demo"
      />,
    );
    expect(
      screen.getByText("PHIẾU TIẾP NHẬN VÀ BÀN GIAO XE"),
    ).toBeInTheDocument();
    expect(screen.getByText("TN-031226-001")).toBeInTheDocument();
    expect(screen.getByText("VV-031226-007")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();

    const interior = document.querySelector(
      '[data-print-section="INTERIOR"]',
    ) as HTMLElement;
    const acRow = within(interior).getByText("Máy lạnh").closest("tr")!;
    const cells = acRow.querySelectorAll("td");
    expect(cells[1]).toHaveTextContent("");
    expect(cells[2]).toHaveTextContent("✓");
    expect(within(interior).getByText("(Không lạnh)")).toBeInTheDocument();

    const belongings = document.querySelector(
      '[data-print-section="BELONGINGS"]',
    ) as HTMLElement;
    expect(within(belongings).getByText("Có")).toBeInTheDocument();
    expect(within(belongings).getByText("K")).toBeInTheDocument();

    expect(screen.getByTestId("print-fuel-2")).toHaveAttribute(
      "data-active",
      "true",
    );
    expect(screen.getByTestId("print-fuel-cell-1")).toHaveAttribute(
      "data-filled",
      "true",
    );
    expect(screen.getByTestId("print-fuel-cell-2")).not.toHaveAttribute(
      "data-filled",
    );
    expect(screen.getByTestId("print-car-diagram")).toBeInTheDocument();
    expect(screen.getByAltText("Góc trước trái")).toHaveAttribute(
      "src",
      "blob:1",
    );
    expect(screen.getAllByText("Tư vấn dịch vụ")).toHaveLength(2);
    expect(screen.queryByTestId("print-form-DELIVERY")).not.toBeInTheDocument();
  });

  it("thêm trang giao xe khi đã có kết quả kiểm lúc giao", () => {
    const delivery = checkSections();
    delivery[0].items[0].result = CheckResult.OK;
    render(
      <ReceptionPrintSheet
        detail={receptionDetail({
          checks: { RECEPTION: checkSections(), DELIVERY: delivery },
        })}
        photoSrcs={{}}
      />,
    );
    expect(screen.getByTestId("print-form-DELIVERY")).toBeInTheDocument();
    expect(screen.getByText("(Kiểm tra lúc giao xe)")).toBeInTheDocument();
    expect(
      screen.queryByText(/Hình ảnh tình trạng xe/),
    ).not.toBeInTheDocument();
  });

  it("mở khóa chiều cao khi in để trang giao xe và trang ảnh không bị cắt", () => {
    render(<ReceptionPrintSheet detail={receptionDetail({})} photoSrcs={{}} />);
    expect(
      screen.getByTestId("reception-print-sheet").querySelector("style"),
    ).toHaveTextContent(PRINT_FLOW_CSS);
  });

  it("đèn cảnh báo chỉ in icon kèm ô tick; mã lạ in tên", () => {
    const base = checkSections()[0];
    const lights = {
      ...base,
      sectionCode: "WARNING_LIGHTS",
      sectionName: "Đèn cảnh báo",
      resultType: CheckResultType.CHECK,
      otherNote: null,
      items: [
        {
          ...base.items[0],
          itemCode: "ABS",
          itemName: "ABS",
          result: CheckResult.CHECKED,
        },
        {
          ...base.items[1],
          itemCode: "CUSTOM_LAMP",
          itemName: "Đèn lạ",
          result: null,
        },
      ],
    };
    render(
      <ReceptionPrintSheet
        detail={receptionDetail({
          checks: { RECEPTION: [...checkSections(), lights], DELIVERY: [] },
        })}
        photoSrcs={{}}
      />,
    );
    expect(screen.getByAltText("ABS")).toBeInTheDocument();
    expect(screen.getByTestId("print-light-ABS")).toHaveTextContent("✓");
    expect(screen.getByTestId("print-light-CUSTOM_LAMP")).toHaveTextContent("");
    expect(screen.getByText("Đèn lạ")).toBeInTheDocument();
  });
});
