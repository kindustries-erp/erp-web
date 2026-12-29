import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  createSettlementDraft,
  GarageSettlementModal,
  settlementSources,
  type GarageSettlementLine,
} from "..";
import {
  ALL_ALLOWED,
  insurerLine,
  settlementLine,
  settlementResult,
  unnettedLine,
} from "../mocks/garageCaseSettlement.fixture";

type Props = ComponentProps<typeof GarageSettlementModal>;

const setup = (line: GarageSettlementLine, patch: Partial<Props> = {}) => {
  const on = {
    onSourceChange: vi.fn(),
    onChange: vi.fn(),
    onSave: vi.fn(),
    onClose: vi.fn(),
  };
  render(
    <GarageSettlementModal
      line={line}
      draft={createSettlementDraft(line, ALL_ALLOWED, "2026-07-20")}
      sources={settlementSources(line, ALL_ALLOWED)}
      statements={<p>danh sách sao kê</p>}
      result={settlementResult()}
      loading={false}
      saving={false}
      {...on}
      {...patch}
    />,
  );
  return on;
};
const save = () => screen.getByRole("button", { name: "Lưu" });

describe("GarageSettlementModal", () => {
  it("thu tiền: tiêu đề, số còn nợ, phần xem trước, lưu", () => {
    const { onSave, onSourceChange } = setup(settlementLine(), {
      invoicePicker: <p>danh sách hóa đơn</p>,
    });
    expect(screen.getByText("Thu tiền · Khách: Anh A")).toBeInTheDocument();
    expect(screen.getByText("Còn nợ 3.500.000")).toBeInTheDocument();
    expect(screen.getByText("danh sách sao kê")).toBeInTheDocument();
    expect(screen.getByText(/bổ sung sau/)).toBeInTheDocument();
    expect(screen.getByTestId("settlement-preview")).toHaveTextContent(
      "Tạo phiếu thu 3.500.000, gắn sao kê BNK-0711",
    );
    fireEvent.click(screen.getByRole("radio", { name: "Tiền mặt" }));
    expect(onSourceChange).toHaveBeenCalledWith({ kind: "CASH" });
    fireEvent.click(save());
    expect(onSave).toHaveBeenCalled();
  });

  it("bổ sung sao kê cho phiếu đã có: không hỏi số tiền, hiện hóa đơn đã cấn", () => {
    setup(insurerLine());
    expect(screen.getByText("Bổ sung · Bảo hiểm: BH X")).toBeInTheDocument();
    expect(
      screen.getByText("Sao kê của phiếu PT-0012 · 10.000.000"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText("Đã cấn")).toBeInTheDocument();
  });

  it("chỉ thiếu phần cấn: không hỏi gì, lưu được ngay", () => {
    const { onSave } = setup(unnettedLine());
    expect(screen.getByText(/chỉ còn cấn với nhau/)).toBeInTheDocument();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText("danh sách sao kê")).toBeNull();
    fireEvent.click(save());
    expect(onSave).toHaveBeenCalled();
  });

  it.each<[string, Partial<Props>]>([
    ["lựa chọn chưa hợp lệ", { error: "Chọn dòng sao kê" }],
    ["đang tính", { loading: true }],
    ["chạy thử hỏng", { result: undefined, failure: "Mất mạng" }],
    [
      "API báo lỗi nghiệp vụ",
      {
        result: settlementResult(
          {},
          {
            issues: [
              {
                code: "X",
                severity: "error",
                message: "Dòng tiền đã dùng",
                ref: null,
                rowNumber: null,
              },
            ],
          },
        ),
      },
    ],
  ])("khóa nút Lưu khi %s", (_, patch) => {
    setup(settlementLine(), patch);
    expect(save()).toBeDisabled();
    expect(screen.getByTestId("settlement-preview")).not.toHaveTextContent(
      "Tạo phiếu thu",
    );
  });
});
