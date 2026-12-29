import type * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseEntryDraft } from "../garageCaseEntryDraft.helper";
import { GarageCaseEntryTopBar } from "./GarageCaseEntryTopBar";

const base = { onOpenMore: vi.fn(), moreCount: 0, moreError: false };
const wrap = (node: React.ReactNode) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      {node}
    </QueryClientProvider>,
  );

describe("GarageCaseEntryTopBar", () => {
  it("bên bảo hiểm chỉ hiện khi là xe bảo hiểm; nút Thông tin khác kèm số ô đã có", () => {
    const onOpenMore = vi.fn();
    const insured = caseDetail({
      quoteDetail: quoteDetail({
        isInsuranceVehicle: true,
        insurerName: "Bảo Việt",
      }),
    });
    const { unmount } = wrap(
      <GarageCaseEntryTopBar
        {...base}
        record={insured}
        moreCount={4}
        onOpenMore={onOpenMore}
      />,
    );
    expect(screen.getByText("Bảo Việt")).toBeTruthy();
    const more = screen.getByRole("button", { name: /Thông tin khác/ });
    expect(more).toHaveTextContent("4");
    fireEvent.click(more);
    expect(onOpenMore).toHaveBeenCalledTimes(1);
    unmount();
    wrap(<GarageCaseEntryTopBar {...base} record={caseDetail()} />);
    expect(screen.queryByText("Bảo Việt")).toBeNull();
  });

  it("form tạo phiếu: ghi chú lần trước hiện dưới hàng đầu, bấm mã phiếu mở phiếu cũ", () => {
    const record = caseDetail({ origin: "NATIVE" });
    const onOpenCase = vi.fn();
    wrap(
      <GarageCaseEntryTopBar
        {...base}
        record={record}
        form={{
          draft: createGarageCaseEntryDraft(record),
          errors: null,
          onHeaderChange: vi.fn(),
          onQuoteChange: vi.fn(),
          onLinesChange: vi.fn(),
          onQuoteAndLinesChange: vi.fn(),
          onAddLine: vi.fn(),
          plateLookup: {
            suggest: vi.fn(),
            suggestByCustomer: vi.fn(),
            pickCustomer: vi.fn(),
            pick: vi.fn(),
            previousNote: {
              note: "Má phanh trước còn mỏng",
              caseId: "c0",
              caseCode: "VV-1",
              completedAt: null,
            },
            onOpenCase,
          },
        }}
      />,
    );
    expect(screen.getByText("Má phanh trước còn mỏng")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Mở phiếu VV-1" }));
    expect(onOpenCase).toHaveBeenCalledWith("c0");
  });

  const form = (record: ReturnType<typeof caseDetail>) => ({
    draft: createGarageCaseEntryDraft(record),
    errors: null,
    onHeaderChange: vi.fn(),
    onQuoteChange: vi.fn(),
    onLinesChange: vi.fn(),
    onQuoteAndLinesChange: vi.fn(),
    onAddLine: vi.fn(),
  });
  const extraRecord = () =>
    caseDetail({
      origin: "NATIVE",
      chassisNumber: "RL4-KHUNG-01",
      quoteDetail: quoteDetail({
        engineNumber: "2NR-MAY-02",
        taxCode: "0312345678",
        customerAddress: "12 Lê Lợi, Quận 1",
      }),
    });

  it("khi xem: hàng hai hiện số khung, số máy, MST và địa chỉ khách", () => {
    wrap(<GarageCaseEntryTopBar {...base} record={extraRecord()} />);
    const row = within(screen.getByTestId("garage-case-entry-top-bar-extra"));
    for (const text of [
      "Số khung",
      "RL4-KHUNG-01",
      "Số máy",
      "2NR-MAY-02",
      "Mã số thuế",
      "0312345678",
      "Địa chỉ",
      "12 Lê Lợi, Quận 1",
    ])
      expect(row.getByText(text)).toBeTruthy();
  });

  it("khi nhập: sửa số khung và MST ngay ở khung đầu phiếu", () => {
    const record = extraRecord();
    const entry = form(record);
    wrap(<GarageCaseEntryTopBar {...base} record={record} form={entry} />);
    fireEvent.change(screen.getByDisplayValue("RL4-KHUNG-01"), {
      target: { value: "RL4-MOI" },
    });
    expect(entry.onHeaderChange).toHaveBeenCalledWith(
      expect.objectContaining({ chassisNumber: "RL4-MOI" }),
    );
    fireEvent.change(screen.getByDisplayValue("0312345678"), {
      target: { value: "0399999999" },
    });
    expect(entry.onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({ taxCode: "0399999999" }),
    );
    expect(screen.getByDisplayValue("2NR-MAY-02")).toBeTruthy();
    expect(screen.getByDisplayValue("12 Lê Lợi, Quận 1")).toBeTruthy();
  });
});
