import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import {
  debtLine,
  payableLines,
} from "../mocks/garageVoucherDebtLines.fixture";
import { GarageVoucherCaseDebtCard } from "./GarageVoucherCaseDebtCard";
import { GarageVoucherOtherAmount } from "./GarageVoucherOtherAmount";

const item = { key: "1", caseId: "c1", amount: null };
const card = (
  props: Partial<React.ComponentProps<typeof GarageVoucherCaseDebtCard>> = {},
) => (
  <GarageVoucherCaseDebtCard
    item={item}
    index={0}
    casePicker={<span>picker</span>}
    voucherType="PAYMENT"
    lines={payableLines}
    picks={[]}
    allPicks={[]}
    onToggle={vi.fn()}
    onAmountChange={vi.fn()}
    onManualAmountChange={vi.fn()}
    onRemove={vi.fn()}
    {...props}
  />
);

describe("GarageVoucherCaseDebtCard", () => {
  it("mỗi khoản một dòng; tick gọi đúng khoản; khoản hết nợ vẫn tick được", () => {
    const onToggle = vi.fn();
    render(card({ onToggle }));
    expect(screen.getByText("Vật tư kho")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "NCC sơn mẫu" }));
    expect(onToggle).toHaveBeenCalledWith(payableLines[1]);
    expect(
      screen.getByRole("checkbox", { name: "NCC kính mẫu" }),
    ).toBeEnabled();
    expect(screen.getByText("Đã hết nợ")).toBeInTheDocument();
  });

  it("đã tick NCC: có ô số tiền, hoa hồng phải lập phiếu riêng, nhập quá thì báo Chi dư", () => {
    const picks = [
      { partyType: "SUPPLIER" as const, partyKey: "NCC1", amount: 4_000_000 },
    ];
    render(card({ picks, allPicks: picks }));
    expect(
      screen.getByRole("textbox", { name: "Số tiền cho NCC sơn mẫu" }),
    ).toHaveValue("4.000.000");
    expect(screen.getByText("Lập phiếu riêng")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Chi dư 1.000.000");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("hoa hồng chi quá thì báo lỗi, hết nợ thì khóa", () => {
    const over = [
      {
        partyType: "COMMISSION_BROKER" as const,
        partyKey: "",
        amount: 600_000,
      },
    ];
    const { rerender } = render(card({ picks: over, allPicks: over }));
    expect(screen.getByRole("alert")).toHaveTextContent("100.000");
    rerender(card({ lines: [debtLine("COMMISSION_BROKER", 0)] }));
    expect(
      screen.getByRole("checkbox", { name: "Hoa hồng môi giới" }),
    ).toBeDisabled();
  });

  it("Khác của phiếu này: tick thì có ô lý do và số tiền, thiếu lý do thì đánh dấu", () => {
    const onOtherToggle = vi.fn();
    const onOtherChange = vi.fn();
    const props = { onOtherToggle, onOtherChange };
    const { rerender } = render(card(props));
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Khác của phiếu này" }),
    );
    expect(onOtherToggle).toHaveBeenCalled();
    const other = { amount: 200_000, note: "" };
    rerender(
      card({ ...props, item: { ...item, other }, otherNoteError: true }),
    );
    const reason = screen.getByRole("textbox", {
      name: "Lý do khác của phiếu này",
    });
    expect(reason).toHaveAttribute("aria-invalid", "true");
    fireEvent.change(reason, { target: { value: "Gửi xe" } });
    expect(onOtherChange).toHaveBeenCalledWith({ ...other, note: "Gửi xe" });
    rerender(card());
    expect(screen.queryByTestId("garage-voucher-case-other")).toBeNull();
  });

  it.each([
    [{}, "Chi trước cho phiếu này"],
    [{ voucherType: "RECEIPT" as const }, "Thu trước cho phiếu này"],
    [{ nonDebt: true }, "Số tiền cho phiếu này"],
  ])("không có khoản để chọn %o: nhập một số tiền", (props, name) => {
    render(card({ lines: [], ...props }));
    expect(screen.getByRole("textbox", { name })).toBeInTheDocument();
    expect(screen.queryByTestId("garage-voucher-debt-lines")).toBeNull();
  });

  it("không có khoản để chọn thì nói rõ vì sao theo trạng thái phiếu", () => {
    const at = (caseStatus?: string, caseStatusName?: string) =>
      card({
        lines: [],
        voucherType: "RECEIPT",
        item: { ...item, caseStatus, caseStatusName },
      });
    const { rerender } = render(at("QUOTED", "Báo giá"));
    expect(
      screen.getByText(/Xe đang "Báo giá", chưa ghi công nợ/),
    ).toBeInTheDocument();
    rerender(at("COMPLETED", "Kết thúc"));
    expect(
      screen.getByText("Phiếu dịch vụ đã kết thúc, không có khoản phải thu"),
    ).toBeInTheDocument();
    rerender(at());
    expect(
      screen.getByText("Phiếu dịch vụ chưa có khoản phải thu"),
    ).toBeInTheDocument();
  });

  it("lỗi tải thì thử lại được", () => {
    const onRetry = vi.fn();
    render(card({ lines: [], loadError: true, onRetry }));
    fireEvent.click(
      within(screen.getByRole("alert")).getByRole("button", {
        name: "Thử lại",
      }),
    );
    expect(onRetry).toHaveBeenCalled();
  });
});

describe("GarageVoucherOtherAmount", () => {
  const other = (total: number, allocated: number, rest: number) => (
    <GarageVoucherOtherAmount
      total={total}
      allocated={allocated}
      other={rest}
      note=""
      onOtherChange={vi.fn()}
      onNoteChange={vi.fn()}
    />
  );

  it("ghi rõ phép cộng; vượt số tiền phiếu thì báo lỗi", () => {
    const { rerender } = render(other(5_000_000, 4_000_000, 1_000_000));
    expect(screen.getByTestId("garage-voucher-other-sum")).toHaveTextContent(
      /5\.000\.000.*4\.000\.000.*1\.000\.000.*không trừ nợ/,
    );
    rerender(other(3_000_000, 4_000_000, 0));
    expect(screen.getByRole("alert")).toHaveTextContent("vượt số tiền phiếu");
  });
});
