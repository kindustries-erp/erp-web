import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { InvoiceVoucherLinks } from "./InvoiceVoucherLinks";

const item = {
  voucherId: "v1",
  code: "BNK-1",
  transDate: "2026-01-04",
  description: "Thu tiền",
  partnerName: null,
  amount: 100,
  canUnlink: true,
};

describe("InvoiceVoucherLinks", () => {
  it("gắn từ gợi ý và chỉ gỡ sau khi xác nhận", async () => {
    const onLink = vi.fn();
    const onUnlink = vi.fn();
    render(
      <InvoiceVoucherLinks
        linked={[item]}
        suggestions={[item, { ...item, voucherId: "v2", code: "BNK-2" }]}
        canLink
        search=""
        onSearchChange={vi.fn()}
        onLink={onLink}
        onUnlink={onUnlink}
      />,
    );

    // Dòng đã gắn không lặp lại trong gợi ý
    expect(
      screen.queryByRole("button", { name: /(Gắn|Link) BNK-1/ }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: /(Gắn|Link) BNK-2/ }),
    );
    expect(onLink).toHaveBeenCalledWith("v2");

    await userEvent.click(
      screen.getByRole("button", { name: /(Gỡ|Unlink) BNK-1/ }),
    );
    expect(onUnlink).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("button", { name: /^(Gỡ liên kết|Unlink)$/ }),
    );
    expect(onUnlink).toHaveBeenCalledWith("v1");
  });
});
