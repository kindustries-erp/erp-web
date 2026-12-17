import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "../../../vehicle-receptions.locale";
import { ReceptionStatus } from "../../../domain/types/vehicleReception.types";
import { ReceptionStatusBadge } from "./ReceptionStatusBadge";

describe("ReceptionStatusBadge", () => {
  it("hiển thị nhãn theo trạng thái", () => {
    render(<ReceptionStatusBadge status={ReceptionStatus.RECEIVED} />);
    expect(screen.getByTestId("reception-status-RECEIVED")).toHaveTextContent(
      "Đã nhận xe",
    );
  });

  it("không có trạng thái thì không hiển thị", () => {
    const { container } = render(<ReceptionStatusBadge status={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
