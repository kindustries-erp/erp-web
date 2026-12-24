import type * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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
});
