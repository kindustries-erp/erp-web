import type * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render as rtlRender, screen } from "@testing-library/react";
import {
  caseDetail,
  caseLine,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseEntryDraft } from "../garageCaseEntryDraft.helper";
import {
  GarageCaseEntryLayout,
  GarageCaseEntryView,
} from "./GarageCaseEntryView";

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
  it("FIXED: Xuất HĐ & Báo giá lên trên bảng, bảng Hạng mục giãn và chỉ bảng cuộn", () => {
    render(
      <GarageCaseEntryView
        record={record}
        layout={GarageCaseEntryLayout.FIXED}
        topAside={<div data-testid="top-aside" />}
        footer={<div data-testid="footer" />}
      />,
    );
    const root = screen.getByTestId("garage-case-entry-view");
    const section = (key: string) =>
      root.querySelector(`[data-section-key="${key}"]`) as HTMLElement;
    const before = (a: string, b: string) =>
      section(a).compareDocumentPosition(section(b)) &
      Node.DOCUMENT_POSITION_FOLLOWING;
    expect(before("customer", "insurance")).toBeTruthy();
    expect(before("quote", "lines")).toBeTruthy();
    const top = root.firstElementChild as HTMLElement;
    expect(top.className).toContain("lg:shrink-0");
    expect(top.contains(section("insurance"))).toBe(true);
    expect(root.className).toContain("lg:flex-1");
    expect(section("lines").className).toContain("lg:flex-1");
    expect(screen.getByTestId("garage-case-entry-lines").className).toContain(
      "flex-1",
    );
    expect(root.lastElementChild?.contains(screen.getByTestId("footer"))).toBe(
      true,
    );
  });

  it("FLOW (mặc định): Hạng mục đứng trước Xuất HĐ & Báo giá", () => {
    render(<GarageCaseEntryView record={record} />);
    const root = screen.getByTestId("garage-case-entry-view");
    const lines = root.querySelector('[data-section-key="lines"]')!;
    const insurance = root.querySelector('[data-section-key="insurance"]')!;
    expect(
      lines.compareDocumentPosition(insurance) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(root.className).not.toContain("lg:flex-1");
  });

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
});
