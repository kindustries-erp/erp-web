import type * as React from "react";
import { describe, expect, it, vi } from "vitest";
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
  it("topAside nằm ở hàng đầu, bottomAside nằm ở hàng dưới sau báo giá", () => {
    render(
      <GarageCaseEntryView
        record={record}
        topAside={<div data-testid="top-aside" />}
        bottomAside={<div data-testid="bottom-aside" />}
        footer={<div data-testid="footer" />}
      />,
    );
    const root = screen.getByTestId("garage-case-entry-view");
    const section = (key: string) =>
      root.querySelector(`[data-section-key="${key}"]`) as HTMLElement;
    expect(root.lastElementChild?.contains(screen.getByTestId("footer"))).toBe(
      true,
    );
    const topRow = section("customer").parentElement!;
    const bottomRow = section("insurance").parentElement!;
    expect(topRow.contains(screen.getByTestId("top-aside"))).toBe(true);
    expect(bottomRow.contains(screen.getByTestId("bottom-aside"))).toBe(true);
    expect(section("quote").parentElement).toBe(bottomRow);
    expect(
      section("quote").compareDocumentPosition(
        screen.getByTestId("bottom-aside"),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("ghép khách hàng + xe cùng hàng trên hạng mục, và bảo hiểm + báo giá cùng hàng dưới hạng mục", () => {
    render(<GarageCaseEntryView record={record} />);
    const root = screen.getByTestId("garage-case-entry-view");
    const section = (key: string) =>
      root.querySelector(`[data-section-key="${key}"]`) as HTMLElement;
    const customerSec = section("customer");
    const headerSec = section("header");
    const linesSec = section("lines");
    const insuranceSec = section("insurance");
    const quoteSec = section("quote");

    expect(customerSec.parentElement).toBe(headerSec.parentElement);
    expect(customerSec.parentElement?.className).toContain("xl:flex-row");
    expect(insuranceSec.parentElement).toBe(quoteSec.parentElement);
    expect(insuranceSec.parentElement?.className).toContain("xl:flex-row");

    const topLevel = Array.from(root.children);
    expect(topLevel.indexOf(customerSec.parentElement!)).toBeLessThan(
      topLevel.indexOf(linesSec),
    );
    expect(topLevel.indexOf(linesSec)).toBeLessThan(
      topLevel.indexOf(insuranceSec.parentElement!),
    );
    expect(section("invoice")).toBeNull();
    expect(section("summary")).toBeNull();

    expect(screen.getByText("Thông tin khách hàng")).toBeTruthy();
    expect(screen.getByText("Thông tin xe")).toBeTruthy();
    expect(screen.getByText("Xuất hóa đơn & Bảo hiểm")).toBeTruthy();
    expect(screen.getByText("Thông tin báo giá")).toBeTruthy();
    expect(screen.getByTestId("garage-case-entry-quote")).toBeTruthy();
    expect(screen.getByText("Hạng mục")).toBeTruthy();
    expect(screen.getByText("Kèn yếu")).toBeTruthy();
  });

  it("về KGara theo field và theo dòng", () => {
    const onRevert = vi.fn();
    render(<GarageCaseEntryView record={record} onRevert={onRevert} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Về giá trị KGara: Yêu cầu của khách",
      }),
    );
    expect(onRevert).toHaveBeenCalledWith({ fields: ["requestDescription"] });
    fireEvent.click(screen.getByRole("button", { name: "Về giá trị KGara 1" }));
    expect(onRevert).toHaveBeenCalledWith({ lineId: "a" });
  });

  it("có form thì chuyển sang ô nhập, thêm dòng gọi onAddLine", () => {
    const form = {
      draft: createGarageCaseEntryDraft(record),
      errors: null,
      onHeaderChange: vi.fn(),
      onQuoteChange: vi.fn(),
      onLinesChange: vi.fn(),
      onQuoteAndLinesChange: vi.fn(),
      onAddLine: vi.fn(),
    };
    render(<GarageCaseEntryView record={record} form={form} />);
    expect(screen.getByLabelText("Yêu cầu của khách")).toBeTruthy();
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
