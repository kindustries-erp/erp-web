import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GarageOrderInvoiceLink } from "./GarageOrderInvoiceLink";

const picker = vi.fn();
vi.mock("@/v2/core/procurement", () => ({
  ProcurementInvoicePicker: (props: Record<string, unknown>) => {
    picker(props);
    return <div data-testid="picker" />;
  },
}));

const t = (_: string, fallback?: string) => fallback ?? "";

describe("GarageOrderInvoiceLink", () => {
  it("chọn hóa đơn thì gắn theo id, bỏ chọn thì gỡ", () => {
    const onChange = vi.fn();
    render(
      <GarageOrderInvoiceLink
        invoiceNo="0000123"
        linked={false}
        canEdit
        onChange={onChange}
        t={t}
      />,
    );
    const props = picker.mock.lastCall![0] as {
      value: string;
      viewing: boolean;
      onSelect: (v: { invoiceId: string | null }) => void;
      onClear: () => void;
    };
    expect(props.value).toBe("0000123");
    expect(props.viewing).toBe(false);
    props.onSelect({ invoiceId: null });
    expect(onChange).not.toHaveBeenCalled();
    props.onSelect({ invoiceId: "inv-1" });
    expect(onChange).toHaveBeenCalledWith("inv-1");
    props.onClear();
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText(/Chọn hóa đơn mua vào/)).toBeTruthy();
  });

  it("không có quyền thì chỉ xem; đã gắn thì báo cách ghi sổ", () => {
    render(
      <GarageOrderInvoiceLink
        invoiceNo={null}
        linked
        canEdit={false}
        onChange={vi.fn()}
        t={t}
      />,
    );
    expect(picker.mock.lastCall![0]).toMatchObject({ viewing: true });
    expect(screen.getByText(/Đã gắn hóa đơn/)).toBeTruthy();
  });
});
