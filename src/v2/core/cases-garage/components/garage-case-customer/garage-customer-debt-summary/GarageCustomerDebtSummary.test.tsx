import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../garageCaseCustomer.locale";
import { customerExtraData } from "../mocks/garageCaseCustomer.fixture";
import { GarageCustomerDebtSummary } from "./GarageCustomerDebtSummary";

describe("GarageCustomerDebtSummary", () => {
  it("hiện mã khách kèm tài khoản KGara, số của API và phạm vi thẻ", () => {
    render(<GarageCustomerDebtSummary {...customerExtraData()} />);
    const box = screen.getByTestId("garage-customer-debt");
    expect(box).toHaveTextContent("KH001");
    expect(box).toHaveTextContent("MAIN");
    expect(box).toHaveTextContent("75%");
    expect(box).toHaveTextContent("20.000.000");
    expect(box).toHaveTextContent(/95 (ngày|days)/);
    expect(box).toHaveTextContent(/9 (phiếu hoàn thành|completed cases)/);
    expect(box).not.toHaveTextContent(/Không rõ tuổi|Unknown age/);
    expect(box).not.toHaveTextContent(/quá hạn|overdue/i);
  });

  it("không có mã khách, không có tổng: nói rõ và để trống tỷ lệ, tuổi nợ", () => {
    render(
      <GarageCustomerDebtSummary
        {...customerExtraData(
          { code: null, name: null },
          {
            recoveryRate: null,
            maxAgeDays: null,
            aging: {
              days0To30: 0,
              days31To60: 0,
              days61To90: 0,
              daysOver90: 0,
              unknownAge: 700_000,
            },
          },
        )}
      />,
    );
    const box = screen.getByTestId("garage-customer-debt");
    expect(box).toHaveTextContent(/không có mã khách|no customer code/);
    expect(box).toHaveTextContent(/(Tỷ lệ thu hồi|Recovery rate): —/);
    expect(box).toHaveTextContent(/Không rõ tuổi|Unknown age/);
    expect(box).not.toHaveTextContent("MAIN");
  });
});
