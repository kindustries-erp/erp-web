import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2TraceabilityDrawer } from "./V2TraceabilityDrawer";
import "../../traceability.locale";

vi.mock(
  "@/v2/shared/components/organisms/v2-standard-drawer",
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import("@/v2/shared/components/organisms/v2-standard-drawer")
      >();
    return {
      ...actual,
      V2StandardDrawer: ({
        open,
        title,
        titleExtra,
        actions,
        children,
      }: {
        open: boolean;
        title: string;
        titleExtra?: React.ReactNode;
        actions?: Array<{ label: string; onClick?: () => void }>;
        children: React.ReactNode;
      }) =>
        open ? (
          <div data-testid="v2-traceability-drawer-mock">
            <h2>{title}</h2>
            <div>{titleExtra}</div>
            <div>{children}</div>
            {actions?.map((a) => (
              <button key={a.label} type="button" onClick={a.onClick}>
                {a.label}
              </button>
            ))}
          </div>
        ) : null,
    };
  },
);

describe("V2TraceabilityDrawer", () => {
  it("renders title with docCode, count badge, and children when open", () => {
    render(
      <V2TraceabilityDrawer open onClose={vi.fn()} docCode="GR-001" count={6}>
        <div>Canvas Content</div>
      </V2TraceabilityDrawer>,
    );
    expect(screen.getByText("Chứng từ liên kết: GR-001")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(screen.getByText("Canvas Content")).toBeInTheDocument();
  });

  it("renders nothing when closed and triggers onClose from footer close button", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <V2TraceabilityDrawer open={false} onClose={onClose}>
        <div>Hidden</div>
      </V2TraceabilityDrawer>,
    );
    expect(screen.queryByTestId("v2-traceability-drawer-mock")).toBeNull();

    rerender(
      <V2TraceabilityDrawer open onClose={onClose}>
        <div>Visible</div>
      </V2TraceabilityDrawer>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Đóng" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
