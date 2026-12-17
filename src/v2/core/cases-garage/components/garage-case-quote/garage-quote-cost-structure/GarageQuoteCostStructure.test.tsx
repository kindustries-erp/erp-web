import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import { grossProfit } from "../mocks/garageQuote.fixture";
import { GarageQuoteCostStructure } from "./GarageQuoteCostStructure";

describe("GarageQuoteCostStructure", () => {
  it("hiện các phần chi phí, lãi gộp, chiết khấu; ẩn chênh lệch bằng 0", () => {
    render(<GarageQuoteCostStructure grossProfit={grossProfit()} />);
    const box = screen.getByTestId("garage-quote-cost");
    expect(box).toHaveTextContent("3.000.000");
    expect(box).toHaveTextContent("44.4%");
    expect(box).toHaveTextContent("1541");
    expect(box).toHaveTextContent("521");
    expect(box).not.toHaveTextContent(/Chênh lệch|Unreconciled/);
    expect(box).not.toHaveTextContent(/có thuế|dự kiến/i);
  });

  it("có chênh lệch sổ thì hiện; chi phí 0 vẫn là số 0", () => {
    render(
      <GarageQuoteCostStructure
        grossProfit={grossProfit({
          cost: 0,
          discount: null,
          costBreakdown: {
            parts: 0,
            outsource: 0,
            commission: 0,
            other: 0,
            generalCommission: 0,
            unreconciled: -4_999_999,
          },
        })}
      />,
    );
    const box = screen.getByTestId("garage-quote-cost");
    expect(box).toHaveTextContent("4.999.999");
    expect(box).not.toHaveTextContent("521");
  });

  it("phiếu chưa ghi nhận chi phí hoặc tải lỗi thì chỉ báo lý do", () => {
    const { rerender } = render(
      <GarageQuoteCostStructure
        grossProfit={grossProfit({
          cost: null,
          profit: null,
          costBreakdown: null,
        })}
      />,
    );
    expect(screen.getByTestId("garage-quote-cost-empty")).toHaveTextContent(
      /hoàn thành|completed/,
    );
    expect(screen.queryByTestId("garage-quote-cost")).toBeNull();
    rerender(<GarageQuoteCostStructure failed />);
    expect(screen.getByTestId("garage-quote-cost-empty")).toHaveTextContent(
      /Không tải được|Could not load/,
    );
  });
});
