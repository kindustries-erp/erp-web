import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  GarageCaseDocumentKind,
  type GarageSourceDocumentViewerProps,
} from "@/v2/core/cases-garage";
import {
  linkedInvoice,
  settlement,
} from "@/v2/core/cases-garage/components/garage-case-financials/mocks/garageCaseFinancials.fixture";
import { GarageCaseDocumentOverlay } from "./GarageCaseDocumentOverlay";

const Viewer = vi.fn(({ document }: GarageSourceDocumentViewerProps) => (
  <div data-testid="source">{`${document.kind}:${document.id}`}</div>
));
const invoiceRef = {
  kind: GarageCaseDocumentKind.INVOICE as const,
  record: linkedInvoice(),
};

describe("GarageCaseDocumentOverlay", () => {
  it("mở thẳng drawer chứng từ gốc theo loại, bỏ qua modal tóm tắt khi có SourceDocumentViewer", () => {
    const onClose = vi.fn();
    render(
      <GarageCaseDocumentOverlay
        document={invoiceRef}
        onClose={onClose}
        SourceDocumentViewer={Viewer}
      />,
    );
    expect(
      screen.queryByTestId("garage-case-document-summary"),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("source")).toHaveTextContent("INVOICE:inv-1");
    Viewer.mock.lastCall?.[0].onClose();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("không có bản gốc hoặc không có drawer gốc thì fallback hộp tóm tắt", () => {
    const { rerender } = render(
      <GarageCaseDocumentOverlay
        document={{
          kind: GarageCaseDocumentKind.SETTLEMENT,
          record: settlement({ bankTransactionId: null }),
        }}
        onClose={vi.fn()}
        SourceDocumentViewer={Viewer}
      />,
    );
    expect(
      screen.getByTestId("garage-case-document-summary"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Mở chứng từ gốc" }),
    ).not.toBeInTheDocument();
    rerender(
      <GarageCaseDocumentOverlay document={invoiceRef} onClose={vi.fn()} />,
    );
    expect(
      screen.getByTestId("garage-case-document-summary"),
    ).toBeInTheDocument();
  });
});
