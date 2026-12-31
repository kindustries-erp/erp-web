import type * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render as rtlRender,
  screen,
  within,
} from "@testing-library/react";
import {
  caseDetail,
  caseLine,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import {
  createGarageCaseEntryDraft,
  type GarageCaseEntryErrors,
} from "../garageCaseEntryDraft.helper";
import { GarageCaseEntryView } from "./GarageCaseEntryView";

vi.mock("@/v2/core/garage-customers/api/garageCustomersApi", async (orig) => ({
  ...(await orig<object>()),
  garageCustomersApi: {
    suggest: vi.fn().mockResolvedValue([]),
    lookup: vi.fn().mockResolvedValue(null),
  },
}));

const render = (ui: React.ReactElement) =>
  rtlRender(ui, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  });

const record = caseDetail({
  requestDescription: "Kèn yếu",
  overriddenFields: ["requestDescription"],
  services: [caseLine({ id: "a", overriddenFields: ["quantity"] })],
});

describe("GarageCaseEntryView", () => {
  const formOf = (source = record) => ({
    draft: createGarageCaseEntryDraft(source),
    errors: null as GarageCaseEntryErrors | null,
    onHeaderChange: vi.fn(),
    onQuoteChange: vi.fn(),
    onLinesChange: vi.fn(),
    onQuoteAndLinesChange: vi.fn(),
    onAddLine: vi.fn(),
  });
  const root = () => screen.getByTestId("garage-case-entry-view");
  const section = (key: string) =>
    root().querySelector(`[data-section-key="${key}"]`) as HTMLElement;
  const resize = (width: number, height: number) => {
    window.innerWidth = width;
    window.innerHeight = height;
    fireEvent(window, new Event("resize"));
  };
  const size = { width: window.innerWidth, height: window.innerHeight };
  afterEach(() => resize(size.width, size.height));

  it("khung đầu phiếu có biển số, SĐT, tên khách, bảo hiểm, số khung, số máy, MST, địa chỉ; ô khác nằm ở Thông tin khác", () => {
    render(
      <GarageCaseEntryView
        record={record}
        moreExtra={<div data-testid="more-extra" />}
      />,
    );
    const top = within(section("customer"));
    for (const label of ["Biển số xe", "Số điện thoại", "Xe bảo hiểm"])
      expect(top.getByText(label)).toBeTruthy();
    expect(screen.queryByText("Kèn yếu")).toBeNull();
    fireEvent.click(top.getByRole("button", { name: /^Thông tin khác/ }));
    const more = within(screen.getByTestId("garage-case-entry-more"));
    expect(more.getByText("Kèn yếu")).toBeTruthy();
    for (const label of ["Số khung", "Số máy", "Mã số thuế", "Địa chỉ"]) {
      expect(top.getByText(label)).toBeTruthy();
      expect(more.queryByText(label)).toBeNull();
    }
    expect(more.getByText("Hãng xe")).toBeTruthy();
    expect(more.queryByText("Biển số xe")).toBeNull();
    expect(more.getByTestId("more-extra")).toBeTruthy();
  });

  it("Thông tin báo giá nằm ngang hàng Hạng mục, có tổng tiền; Xuất hóa đơn ngay dưới Hạng mục", () => {
    render(<GarageCaseEntryView record={record} />);
    const left = section("lines").parentElement!;
    expect(section("insurance").parentElement).toBe(left);
    expect(section("quote").parentElement?.parentElement).toBe(
      left.parentElement,
    );
    expect(left.parentElement?.className).toContain("xl:flex-row");
    expect(
      within(section("quote")).getByTestId("garage-case-entry-totals"),
    ).toBeTruthy();
  });

  it("cửa sổ đủ rộng và cao thì cố định bố cục, còn lại cuộn cả trang", () => {
    render(<GarageCaseEntryView record={record} />);
    resize(1440, 900);
    expect(root().dataset.layout).toBe("fixed");
    resize(1440, 700);
    expect(root().dataset.layout).toBe("scroll");
    resize(1024, 900);
    expect(root().dataset.layout).toBe("scroll");
  });

  it("bố cục cố định: chỉ bảng hạng mục cuộn riêng, hai cột không tự cuộn", () => {
    render(<GarageCaseEntryView record={record} />);
    resize(1440, 900);
    const scrollers = [...root().querySelectorAll("div")].filter((el) =>
      /(^|\s)overflow(-y)?-(auto|scroll)(\s|$)/.test(el.className),
    );
    expect(scrollers).toEqual([
      section("lines").querySelector("table")!.parentElement,
    ]);
  });

  it("màn chính không hiện giá vốn, GCN; nút Nội bộ mở modal để xem", () => {
    render(<GarageCaseEntryView record={record} />);
    expect(screen.queryByText("Giá vốn")).toBeNull();
    expect(screen.queryByText("GCN")).toBeNull();
    expect(screen.queryByText("Phụ tùng ngoài phiếu")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Nội bộ" }));
    const modal = within(screen.getByTestId("garage-case-internal-modal"));
    expect(modal.getByText("Giá vốn")).toBeTruthy();
    expect(modal.getByText("GCN")).toBeTruthy();
    expect(modal.getByText("Phụ tùng ngoài phiếu")).toBeTruthy();
  });

  it("xe thường vẫn có đủ nội bộ thanh toán, hoa hồng MG, GĐV, người môi giới và giám định viên", () => {
    render(<GarageCaseEntryView record={record} form={formOf()} />);
    const quote = within(section("quote"));
    for (const label of [
      "Nội bộ thanh toán",
      "Hoa hồng MG",
      "Hoa hồng GĐV",
      "Người môi giới",
      "Giám định viên",
    ])
      expect(quote.getByLabelText(label)).toBeTruthy();
    expect(quote.queryByLabelText("Bảo hiểm trả")).toBeNull();
  });

  it("tick xuất hóa đơn vẫn thu gọn, bấm mới mở, có ô sai thì tự mở", () => {
    const form = formOf();
    form.draft.quote.wantsInvoice = false;
    const invoiceExtra = <div data-testid="einvoice" />;
    const { rerender } = render(
      <GarageCaseEntryView
        record={record}
        form={form}
        invoiceExtra={invoiceExtra}
      />,
    );
    expect(screen.queryByTestId("garage-case-entry-invoice")).toBeNull();
    expect(screen.queryByTestId("einvoice")).toBeNull();
    const quote = { ...form.draft.quote, wantsInvoice: true };
    rerender(
      <GarageCaseEntryView
        record={record}
        form={{ ...form, draft: { ...form.draft, quote } }}
        invoiceExtra={invoiceExtra}
      />,
    );
    expect(screen.getByTestId("einvoice")).toBeTruthy();
    const toggle = () =>
      within(section("insurance")).getByTestId("drawer-section-toggle-btn");
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggle());
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
    const withError = (key: "manufactureYear" | "customerIdentityNumber") =>
      rerender(
        <GarageCaseEntryView
          record={record}
          form={{
            ...form,
            draft: { ...form.draft, quote },
            errors: { header: [key], quote: [], lines: [] },
          }}
          invoiceExtra={invoiceExtra}
        />,
      );
    withError("manufactureYear");
    expect(toggle()).toHaveAttribute("aria-expanded", "false");
    withError("customerIdentityNumber");
    expect(toggle()).toHaveAttribute("aria-expanded", "true");
  });

  it("có ô sai trong Thông tin khác thì nút báo đỏ", () => {
    const form = formOf();
    form.errors = { header: ["manufactureYear"], quote: [], lines: [] };
    render(<GarageCaseEntryView record={record} form={form} />);
    expect(
      screen.getByRole("button", { name: /Thông tin khác.*Có ô sai/ }),
    ).toHaveAttribute("aria-invalid", "true");
  });

  it("về KGara theo field và theo dòng", () => {
    const onRevert = vi.fn();
    render(<GarageCaseEntryView record={record} onRevert={onRevert} />);
    fireEvent.click(screen.getByRole("button", { name: "Về giá trị KGara 1" }));
    expect(onRevert).toHaveBeenCalledWith({ lineId: "a" });
    fireEvent.click(screen.getByRole("button", { name: /^Thông tin khác/ }));
    fireEvent.click(
      screen.getByRole("button", {
        name: "Về giá trị KGara: Yêu cầu của khách",
      }),
    );
    expect(onRevert).toHaveBeenCalledWith({ fields: ["requestDescription"] });
  });

  it("có form thì chuyển sang ô nhập, thêm dòng gọi onAddLine", () => {
    const form = formOf();
    render(<GarageCaseEntryView record={record} form={form} />);
    fireEvent.change(screen.getByLabelText("Hoa hồng MG"), {
      target: { value: "50000" },
    });
    expect(form.onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({ brokerCommissionAmount: 50000 }),
    );
    fireEvent.click(screen.getByText("Thêm dòng"));
    expect(form.onAddLine).toHaveBeenCalled();
  });

  describe("bật Xuất hóa đơn phải nhập thuế suất", () => {
    const setup = (origin: "NATIVE" | "KGARA_SYNC" = "NATIVE") => {
      const source = caseDetail({
        origin,
        services: [
          caseLine({ id: "a", taxRate: null }),
          caseLine({ id: "b", lineNumber: 2, taxRate: 0 }),
        ],
      });
      const draft = createGarageCaseEntryDraft(source);
      const form = {
        draft,
        errors: null as GarageCaseEntryErrors | null,
        onHeaderChange: vi.fn(),
        onQuoteChange: vi.fn(),
        onLinesChange: vi.fn(),
        onQuoteAndLinesChange: vi.fn(),
        onAddLine: vi.fn(),
      };
      return { source, form };
    };
    const modal = () => screen.queryByTestId("garage-case-invoice-tax-modal");
    const apply = () =>
      within(screen.getByRole("dialog")).getByRole<HTMLButtonElement>(
        "button",
        { name: "Áp dụng tất cả" },
      );

    it("hỏi thuế trước, để trống hoặc 0 thì không áp được; xác nhận ghi cả báo giá và mọi dòng", () => {
      const { source, form } = setup();
      render(<GarageCaseEntryView record={source} form={form} />);
      fireEvent.click(screen.getByRole("checkbox", { name: "Xuất hóa đơn" }));
      expect(modal()).toBeTruthy();
      expect(form.onQuoteChange).not.toHaveBeenCalled();
      expect(apply().disabled).toBe(true);
      fireEvent.click(screen.getByRole("button", { name: "8%" }));
      expect(apply().disabled).toBe(false);
      fireEvent.click(apply());
      const [quote, lines] = form.onQuoteAndLinesChange.mock.calls[0];
      expect(quote.wantsInvoice).toBe(true);
      expect(lines.map((l: { taxRate: number }) => l.taxRate)).toEqual([8, 8]);
      expect(modal()).toBeNull();
    });

    it("Hủy thì không bật; bật Xe bảo hiểm cũng hỏi", () => {
      const { source, form } = setup();
      render(<GarageCaseEntryView record={source} form={form} />);
      fireEvent.click(screen.getByRole("switch", { name: "Xe bảo hiểm" }));
      expect(modal()).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Hủy" }));
      expect(modal()).toBeNull();
      expect(form.onQuoteChange).not.toHaveBeenCalled();
      expect(form.onQuoteAndLinesChange).not.toHaveBeenCalled();
    });

    it("phiếu KGara bật ngay, không hỏi", () => {
      const { source, form } = setup("KGARA_SYNC");
      render(<GarageCaseEntryView record={source} form={form} />);
      fireEvent.click(screen.getByRole("checkbox", { name: "Xuất hóa đơn" }));
      expect(modal()).toBeNull();
      expect(form.onQuoteChange).toHaveBeenCalledWith(
        expect.objectContaining({ wantsInvoice: true }),
      );
    });

    it("lưu bị chặn: tô đỏ ô thuế của dòng còn thiếu, nêu số dòng", () => {
      const { source, form } = setup();
      form.draft.quote.wantsInvoice = true;
      form.draft.lines[0].taxRate = 8;
      form.errors = { header: [], quote: [], lines: [], taxLines: ["a", "b"] };
      const { container } = render(
        <GarageCaseEntryView record={source} form={form} />,
      );
      expect(container.querySelectorAll('[aria-invalid="true"]')).toHaveLength(
        1,
      );
      expect(
        screen.getByText(/phải có thuế suất lớn hơn 0.*\(2\)/),
      ).toBeTruthy();
    });
  });
});
