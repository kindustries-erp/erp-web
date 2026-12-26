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
    // Phiếu DV nằm sau hàng Bên trả / Đối tượng / Biển số.
    expect(grid.lastElementChild).toHaveAttribute(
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

  it("Bên trả là combobox, đứng trước ô đối tượng cùng hàng (columns=4)", () => {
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
    const payerLabel = screen.getByText("Bên trả");
    expect(before(payerLabel, screen.getByText("partner-picker"))).toBe(true);
    // Đối tượng chiếm 2 ô ở xl, nên Bên trả (1 ô) + Đối tượng (2 ô) + Biển số (1 ô) = 4 ô.
    expect(
      screen.getByText("partner-picker").closest(".xl\\:col-span-2"),
    ).not.toBeNull();
    unmount();
  });

  it("slot QR là nhóm riêng ở cuối, sau Đính kèm và Ghi chú; nhóm có data-section-key cho mục lục", () => {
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
      "attachments",
      "note",
      "transfer",
    ]);
    expect(
      screen.getByTestId("garage-voucher-section-transfer"),
    ).toHaveTextContent("qr-slot");
    expect(screen.getByText("Chuyển khoản & QR")).toBeInTheDocument();
  });

  it("columns=4: Đính kèm cạnh Ghi chú, trạng thái sau khi lưu nằm ở gợi ý loại phiếu", () => {
    const form = (patch: Partial<typeof draft> = {}) => (
      <GarageCaseVoucherForm
        context={context}
        draft={{ ...draft, ...patch }}
        onChange={vi.fn()}
        columns={4}
        attachmentSlot={<span>files</span>}
      />
    );
    const { rerender } = render(form({ voucherType: "RECEIPT" }));
    const row = document.querySelector('[data-section-key="attachments"]')
      ?.parentElement as HTMLElement;
    expect(row.className).toContain("md:grid-cols-2");
    expect(row.lastElementChild).toHaveAttribute("data-section-key", "note");
    // Nhãn ẩn trên màn hình nhưng vẫn gọi được ô bằng tên.
    expect(within(row).getByText("Ghi chú", { selector: "label" })).toHaveClass(
      "sr-only",
    );
    expect(screen.getByText(/Lưu xong là ghi đã thu/)).toBeInTheDocument();
    expect(screen.queryByText(/Mã phiếu do hệ thống tự sinh/)).toBeNull();
    rerender(form({ voucherType: "PAYMENT" }));
    expect(
      screen.getByText(/Lưu xong ở trạng thái chờ duyệt/),
    ).toBeInTheDocument();
    // Phiếu dự kiến chưa ghi đã thu nên không nói trạng thái.
    rerender(form({ voucherType: "RECEIPT", expected: true }));
    expect(screen.queryByText(/Lưu xong/)).toBeNull();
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
