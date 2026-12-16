import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { NetoffPartnerSummary } from "./NetoffPartnerSummary";
import type { NetoffPartnerSummaryProps } from "./NetoffPartnerSummary.type";

const props = (
  over: Partial<NetoffPartnerSummaryProps> = {},
): NetoffPartnerSummaryProps => ({
  overview: {
    name: "An Phát",
    taxCode: null,
    openTotal: 30,
    openCount: 2,
    unallocated: null,
    otherPartnerCodes: [],
  },
  sourceRemaining: 12,
  actionable: true,
  proposalCount: 2,
  debtLink: <a href="/invoice-debts">Công nợ</a>,
  onDistribute: vi.fn(),
  ...over,
});

describe("NetoffPartnerSummary", () => {
  it("phân bổ tự động và để trên đối tượng", async () => {
    const p = props();
    render(<NetoffPartnerSummary {...p} />);
    await userEvent.click(
      screen.getByRole("button", { name: /Phân bổ tự động|Auto distribute/ }),
    );
    expect(p.onDistribute).toHaveBeenCalled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: /Để trên đối tượng|Keep on partner/ }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("An Phát");
    expect(screen.getByRole("link", { name: "Công nợ" })).toBeInTheDocument();
  });

  it("không có hóa đơn mở thì khóa nút phân bổ; chỉ xem thì ẩn nút", () => {
    const { rerender } = render(
      <NetoffPartnerSummary {...props({ proposalCount: 0 })} />,
    );
    expect(
      screen.getByRole("button", { name: /Phân bổ tự động|Auto distribute/ }),
    ).toBeDisabled();
    rerender(<NetoffPartnerSummary {...props({ actionable: false })} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
