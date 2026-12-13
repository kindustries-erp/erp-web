import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { NetoffPanel } from "./NetoffPanel";
import type { NetoffPanelProps } from "./NetoffPanel.type";

const props = (over: Partial<NetoffPanelProps> = {}): NetoffPanelProps => ({
  source: {
    id: "v1",
    code: "BNK-1",
    direction: "IN",
    amount: 100,
    used: 0,
    remaining: 100,
    blockedReason: null,
    journalPosted: false,
  },
  items: [],
  candidates: [
    {
      targetId: "i1",
      code: "HD-1",
      issueDate: null,
      partnerName: null,
      remaining: 70,
      reasons: [],
    },
  ],
  search: "",
  canUpdate: true,
  onSearchChange: vi.fn(),
  onAllocate: vi.fn().mockResolvedValue(true),
  onReverse: vi.fn(),
  onChangeAmount: vi.fn(),
  ...over,
});

describe("NetoffPanel", () => {
  it("chọn hóa đơn, xác nhận rồi mới gửi", async () => {
    const p = props();
    render(<NetoffPanel {...p} />);
    await userEvent.click(
      screen.getByRole("button", { name: /(Chọn|Select) HD-1/ }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    );
    expect(p.onAllocate).not.toHaveBeenCalled();
    const confirm = screen.getAllByRole("button", {
      name: /^(Cấn trừ|Net off)$/,
    });
    await userEvent.click(confirm[confirm.length - 1]);
    expect(p.onAllocate).toHaveBeenCalledWith([{ targetId: "i1", amount: 70 }]);
  });

  it("dòng bị chặn thì không cho chọn hóa đơn", () => {
    render(
      <NetoffPanel
        {...props({
          source: { ...props().source, blockedReason: "Dòng tiền đã hủy" },
        })}
      />,
    );
    expect(screen.getByText("Dòng tiền đã hủy")).toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });
});
