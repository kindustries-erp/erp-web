import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { GarageCaseVoucherForm } from "./GarageCaseVoucherForm";

const context = {
  caseCode: "SC-1",
  licensePlate: "30A-1",
  customerName: "Anh Minh",
  outstanding: 500,
};
const draft = createGarageVoucherDraft(context, "RECEIPT", "2026-12-01");

describe("GarageCaseVoucherForm: nhóm DrawerSection và slot", () => {
  it("3 nhóm mặc định; Hình thức nằm trong Thông tin phiếu; không còn nhóm Thanh toán/QR", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        showLicensePlate
      />,
    );
    for (const title of ["Thông tin phiếu", "Đối tượng và xe", "Ghi chú"])
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    for (const gone of [
      "Phiếu dịch vụ",
      "Thanh toán",
      "Chuyển khoản & QR",
      "Đính kèm",
    ])
      expect(screen.queryByText(gone)).toBeNull();
    const partner = screen.getByTestId("garage-voucher-section-partner");
    expect(partner).toHaveTextContent("Bên trả");
    expect(partner).toHaveTextContent("Biển số");
    const info = screen.getByTestId("garage-voucher-section-info");
    expect(info).toHaveTextContent("Số tiền");
    expect(info).toHaveTextContent("Hình thức");
  });

  it("slot phiếu DV nằm đầu Đối tượng và xe; slot đối tượng thay ô tên; slot đính kèm thêm nhóm", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        caseSlot={<span>case-picker</span>}
        partnerSlot={<span>partner-picker</span>}
        attachmentSlot={<span>files</span>}
      />,
    );
    const partner = screen.getByTestId("garage-voucher-section-partner");
    const grid = partner.firstElementChild as HTMLElement;
    expect(grid.firstElementChild).toHaveAttribute(
      "data-testid",
      "garage-voucher-case",
    );
    expect(within(partner).getByText("case-picker")).toBeInTheDocument();
    expect(within(partner).getByText("partner-picker")).toBeInTheDocument();
    expect(
      screen.queryByPlaceholderText(/Bỏ trống thì lấy tên khách/),
    ).toBeNull();
    expect(
      screen.getByTestId("garage-voucher-section-attachments"),
    ).toHaveTextContent("files");
  });

  it("columns=4: lưới xl 4 cột, Loại phiếu cả hàng, radio nằm ngang", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        columns={4}
      />,
    );
    const info = screen.getByTestId("garage-voucher-section-info");
    const grid = info.firstElementChild as HTMLElement;
    expect(grid.className).toContain("xl:grid-cols-4");
    const typeGroup = within(info).getByRole("radiogroup", {
      name: "Loại phiếu",
    });
    expect(typeGroup.className).toContain("flex-wrap");
    expect(typeGroup.closest(".xl\\:col-span-4")).not.toBeNull();
  });

  it("Bên trả nằm ngang, đứng trước ô đối tượng (slot hoặc ô tên mặc định)", () => {
    const before = (a: Node, b: Node) =>
      !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const { unmount } = render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        columns={4}
        partnerSlot={<span>partner-picker</span>}
      />,
    );
    const payer = screen.getByRole("radiogroup", { name: "Bên trả" });
    expect(payer.className).toContain("flex-wrap");
    expect(payer.closest(".sm\\:col-span-2")).not.toBeNull();
    expect(before(payer, screen.getByText("partner-picker"))).toBe(true);
    unmount();

    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
      />,
    );
    const modalPayer = screen.getByRole("radiogroup", { name: "Bên trả" });
    expect(modalPayer.closest(".md\\:col-span-2")).not.toBeNull();
    expect(
      before(
        modalPayer,
        screen.getByPlaceholderText(/Bỏ trống thì lấy tên khách/),
      ),
    ).toBe(true);
  });

  it("slot QR là nhóm riêng sau Đối tượng và xe; nhóm có data-section-key cho mục lục", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
        transferSlot={<span>qr-slot</span>}
        attachmentSlot={<span>files</span>}
      />,
    );
    const keys = Array.from(
      document.querySelectorAll("[data-section-key]"),
    ).map((el) => el.getAttribute("data-section-key"));
    expect(keys).toEqual([
      "info",
      "partner",
      "transfer",
      "attachments",
      "note",
    ]);
    expect(
      screen.getByTestId("garage-voucher-section-transfer"),
    ).toHaveTextContent("qr-slot");
    expect(screen.getByText("Chuyển khoản & QR")).toBeInTheDocument();
  });

  it("mặc định 2 cột cho modal", () => {
    render(
      <GarageCaseVoucherForm
        context={context}
        draft={draft}
        onChange={vi.fn()}
      />,
    );
    const grid = screen.getByTestId("garage-voucher-section-info")
      .firstElementChild as HTMLElement;
    expect(grid.className).toContain("md:grid-cols-2");
    expect(grid.className).not.toContain("xl:grid-cols-4");
  });
});
