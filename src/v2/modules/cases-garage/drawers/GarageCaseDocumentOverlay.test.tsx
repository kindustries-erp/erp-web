import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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
  it("mở chứng từ gốc: đóng tóm tắt, hiện drawer gốc theo loại", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <GarageCaseDocumentOverlay
        document={invoiceRef}
        onClose={onClose}
        SourceDocumentViewer={Viewer}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mở chứng từ gốc" }));
    expect(onClose).toHaveBeenCalled();
    rerender(
      <GarageCaseDocumentOverlay
        document={null}
        onClose={onClose}
        SourceDocumentViewer={Viewer}
      />,
    );
    expect(screen.getByTestId("source")).toHaveTextContent("INVOICE:inv-1");
    Viewer.mock.lastCall?.[0].onClose();
  });

  it("không có bản gốc hoặc không có drawer gốc thì chỉ có tóm tắt", () => {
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
      screen.queryByRole("button", { name: "Mở chứng từ gốc" }),
    ).not.toBeInTheDocument();
    rerender(
      <GarageCaseDocumentOverlay document={invoiceRef} onClose={vi.fn()} />,
    );
    expect(
      screen.queryByRole("button", { name: "Mở chứng từ gốc" }),
    ).not.toBeInTheDocument();
  });
});
