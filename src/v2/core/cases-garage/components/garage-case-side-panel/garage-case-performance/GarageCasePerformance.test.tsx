import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import "../../../garageCases.locale";
import "../garageCaseSidePanel.locale";
import { grossProfit } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { GarageCasePerformance } from "./GarageCasePerformance";

describe("GarageCasePerformance", () => {
  it("hiện số của API, chỉ liệt kê phần chi phí khác 0, không có lãi có thuế", () => {
    const { container } = render(
      <GarageCasePerformance grossProfit={grossProfit()} />,
    );
    expect(container).toHaveTextContent("9.000.000");
    expect(container).toHaveTextContent("4.000.000");
    expect(container).toHaveTextContent("44.4%");
    expect(container).toHaveTextContent("1541");
    expect(container).toHaveTextContent("521");
    expect(container).not.toHaveTextContent(/↳ (Khác|Other)/);
    expect(container).not.toHaveTextContent(/Chênh lệch|Unreconciled/);
    expect(container).not.toHaveTextContent(/có thuế|dự kiến/i);
  });

  it("phiếu chưa hoàn thành thì không có số nào", () => {
    const { container } = render(
      <GarageCasePerformance
        grossProfit={grossProfit({
          status: "IN_PROGRESS",
          revenue: null,
          cost: null,
          profit: null,
          margin: null,
          discount: null,
          costBreakdown: null,
        })}
      />,
    );
    expect(container).toHaveTextContent(/hoàn thành|completed/);
    expect(container).not.toHaveTextContent(/Doanh thu \(|Revenue \(/);
  });

  it("tải lỗi thì báo lỗi", () => {
    const { container } = render(<GarageCasePerformance failed />);
    expect(container).toHaveTextContent(/Không tải được|Could not load/);
  });
});
