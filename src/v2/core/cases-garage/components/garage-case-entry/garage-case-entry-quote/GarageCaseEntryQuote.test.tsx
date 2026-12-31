import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
} from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryQuote } from "./GarageCaseEntryQuote";

const native = caseDetail({
  origin: "NATIVE",
  quoteDetail: quoteDetail({
    driverName: "An",
    discountRate: null,
    discountAmount: 50_000,
  }),
});

function Editing({
  onChange,
}: {
  onChange: (draft: GarageCaseQuoteDraft) => void;
}) {
  const [draft, setDraft] = React.useState(() =>
    createGarageCaseQuoteDraft(native),
  );
  return (
    <GarageCaseEntryQuote
      record={native}
      draft={draft}
      preTaxAmount={1_000_000}
      onChange={(next) => {
        setDraft(next);
        onChange(next);
      }}
    />
  );
}

describe("GarageCaseEntryQuote", () => {
  it("chế độ xem: hiện giá trị đang lưu, trống là —, không có ô nhập", () => {
    render(<GarageCaseEntryQuote record={native} />);
    expect(screen.getByText("50.000 ₫")).toBeTruthy();
    expect(screen.getByText("Xe bảo hiểm")).toBeTruthy();
    expect(screen.getByText("Không")).toBeTruthy();
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("nội bộ thanh toán: vượt phần khách trả thì báo ngay, hợp lệ lại thì hết đỏ dù lần Lưu trước báo lỗi", () => {
    const draft = createGarageCaseQuoteDraft(native);
    const view = (generalCommissionAmount: number) => (
      <GarageCaseEntryQuote
        record={native}
        draft={{
          ...draft,
          generalCommissionAmount,
          internalPaymentApplied: true,
        }}
        errors={["generalCommissionAmount"]}
        preTaxAmount={1_000_000}
        onChange={vi.fn()}
      />
    );
    const box = () =>
      screen.getByRole("textbox", { name: "Nội bộ thanh toán" });
    const { rerender } = render(view(950_001));
    expect(
      screen.getByText(
        "Không được lớn hơn phần khách trả trước thuế (950.000 đ)",
      ),
    ).toBeInTheDocument();
    expect(box()).toHaveAttribute("aria-invalid", "true");
    rerender(view(950_000));
    expect(box()).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByText(/Không được lớn hơn/)).toBeNull();
  });

  it("xe không bảo hiểm ẩn ô BH trả; bật công tắc thì hiện", () => {
    const onChange = vi.fn();
    render(<Editing onChange={onChange} />);
    expect(screen.queryByLabelText("Bảo hiểm trả (sau thuế)")).toBeNull();
    fireEvent.click(screen.getByRole("switch", { name: "Xe bảo hiểm" }));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ isInsuranceVehicle: true }),
    );
    expect(screen.getByLabelText("Bảo hiểm trả (sau thuế)")).toBeTruthy();
  });

  it("hiển thị trực tiếp thông tin khách, xe và gia công thuê ngoài (không thu gọn)", () => {
    render(<GarageCaseEntryQuote record={native} />);
    expect(screen.getByText("An")).toBeTruthy();
    expect(screen.getByText("Gia công thuê ngoài")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: /^Thông tin khác/ }),
    ).toBeNull();
  });

  it("ô lỗi hiển thị trực tiếp", () => {
    render(
      <GarageCaseEntryQuote
        record={native}
        draft={createGarageCaseQuoteDraft(native)}
        errors={["odometerKm"]}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Số km")).toBeTruthy();
  });

  it("nhập chữ cập nhật bản nháp", () => {
    const onChange = vi.fn();
    render(<Editing onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Tên lái xe"), {
      target: { value: "Bình" },
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ driverName: "Bình" }),
    );
  });

  it("ô sai hiện thông báo lỗi", () => {
    render(
      <GarageCaseEntryQuote
        record={native}
        draft={createGarageCaseQuoteDraft(native)}
        errors={["discountRate"]}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText(/chiết khấu tối đa 100%/)).toBeTruthy();
  });

  it("phiếu KGara: có bản nháp thì sửa được báo giá và hoa hồng", () => {
    const sync = caseDetail({ origin: "KGARA_SYNC" });
    const onChange = vi.fn();
    render(
      <GarageCaseEntryQuote
        record={sync}
        draft={createGarageCaseQuoteDraft(sync)}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole("switch", { name: "Xe bảo hiểm" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Hoa hồng MG"), {
      target: { value: "50000" },
    });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ brokerCommissionAmount: 50_000 }),
    );
  });
  it("Chiết khấu: gõ % thì ô tiền suy ra từ thành tiền trước thuế; gõ tiền thì bỏ %", () => {
    const onChange = vi.fn();
    render(<Editing onChange={onChange} />);
    const rate = screen.getByLabelText(
      "Chiết khấu phiếu (%)",
    ) as HTMLInputElement;
    const amount = screen.getByLabelText(
      "Chiết khấu phiếu",
    ) as HTMLInputElement;
    expect(amount.value).toBe("50.000");
    fireEvent.change(rate, { target: { value: "10" } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ discountRate: 10, discountAmount: null }),
    );
    expect(amount.value).toBe("100.000");
    fireEvent.change(amount, { target: { value: "20000" } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ discountRate: null, discountAmount: 20_000 }),
    );
  });

  it("Chiết khấu chế độ xem: một dòng gồm % và tiền", () => {
    const rated = caseDetail({
      origin: "NATIVE",
      quoteDetail: quoteDetail({ discountRate: 5, discountAmount: null }),
    });
    render(<GarageCaseEntryQuote record={rated} preTaxAmount={200_000} />);
    expect(screen.getByText("Chiết khấu phiếu")).toBeTruthy();
    expect(screen.getByText(/5% · 10\.000/)).toBeTruthy();
  });
  it("Hoa hồng: gõ % tính tiền trên thành tiền sau chiết khấu; gõ tiền thì xóa %", () => {
    const onChange = vi.fn();
    render(<Editing onChange={onChange} />);
    const rate = screen.getByLabelText("Hoa hồng MG (%)") as HTMLInputElement;
    fireEvent.change(rate, { target: { value: "10" } });
    // (1.000.000 − chiết khấu 50.000) × 10%
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ brokerCommissionAmount: 95_000 }),
    );
    const amount = screen.getByLabelText("Hoa hồng MG") as HTMLInputElement;
    expect(amount.value).toBe("95.000");
    fireEvent.change(amount, { target: { value: "70000" } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ brokerCommissionAmount: 70_000 }),
    );
    expect(rate.value).toBe("");
  });

  it("ô % không có nút máy tính để nhường chỗ cho ô tiền", () => {
    render(<Editing onChange={vi.fn()} />);
    const cell = (name: string) => screen.getByLabelText(name).parentElement!;
    expect(
      cell("Hoa hồng MG").querySelector('[data-testid="v2-number-calc-btn"]'),
    ).not.toBeNull();
    const row = cell("Hoa hồng MG (%)");
    expect(
      row.querySelectorAll('[data-testid="v2-number-calc-btn"]'),
    ).toHaveLength(1);
  });

  it("Chiết khấu: gõ số tiền thì hiển thị % tương ứng theo thành tiền trước thuế", () => {
    const onChange = vi.fn();
    render(<Editing onChange={onChange} />);
    const rate = screen.getByLabelText(
      "Chiết khấu phiếu (%)",
    ) as HTMLInputElement;
    const amount = screen.getByLabelText(
      "Chiết khấu phiếu",
    ) as HTMLInputElement;
    // native có discountAmount = 50.000 trên preTaxAmount = 1.000.000 -> 5%
    expect(rate.value).toBe("5");
    fireEvent.change(amount, { target: { value: "20000" } });
    expect(rate.value).toBe("2");
  });
});
