import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import "@/v2/core/invoices/locales/invoices.locale";
import {
  InvoiceDrawerNetoffTab,
  type InvoiceDrawerNetoffTabProps,
} from "./InvoiceDrawerNetoffTab";
import { netoffTabFixture } from "./invoiceDrawerNetoffTab.fixtures";

const renderTab = (props: InvoiceDrawerNetoffTabProps) =>
  render(<InvoiceDrawerNetoffTab {...props} />);

describe("InvoiceDrawerNetoffTab", () => {
  it("gọn hai mục: cấn trừ và liên kết tra cứu, chọn được dòng tiền", async () => {
    const props = netoffTabFixture();
    const add = vi.fn();
    props.netoff.draft.add = add;
    renderTab(props);

    expect(
      screen.getByText(/Cấn trừ công nợ hóa đơn|Net off invoice debt/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Liên kết tra cứu|Reference links/),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: /(Chọn|Select) BNK-2/ }),
    );
    expect(add).toHaveBeenCalled();
  });

  it("báo phần đã cấn từ dòng tiền ngoài quyền xem", () => {
    renderTab(netoffTabFixture({ hiddenAmount: 500 }));
    expect(screen.getByText(/500/)).toBeInTheDocument();
  });
});
