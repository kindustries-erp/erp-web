import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { NetoffPanel } from "./NetoffPanel";
import { useNetoffDraft } from "./NetoffPanel.hook";
import type { NetoffPanelProps } from "./NetoffPanel.type";

type HarnessProps = Omit<NetoffPanelProps, "draft"> & {
  onAllocate: () => Promise<boolean>;
};

/** Người gọi giữ phiếu nháp và đặt nút cấn trừ, như footer drawer. */
const Harness = ({ onAllocate, ...panel }: HarnessProps) => {
  const draft = useNetoffDraft({
    sourceRemaining: panel.source.remaining,
    resetKey: panel.source.id,
    onAllocate,
  });
  return (
    <>
      <NetoffPanel {...panel} draft={draft} />
      <button type="button" onClick={() => draft.setConfirming(true)}>
        footer
      </button>
    </>
  );
};

const props = (over: Partial<HarnessProps> = {}): HarnessProps => ({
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
    render(<Harness {...p} />);
    await userEvent.click(
      screen.getByRole("button", { name: /(Chọn|Select) HD-1/ }),
    );
    await userEvent.click(screen.getByRole("button", { name: "footer" }));
    expect(p.onAllocate).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    );
    expect(p.onAllocate).toHaveBeenCalledWith([{ targetId: "i1", amount: 70 }]);
  });

  it("dòng bị chặn thì không cho chọn hóa đơn", () => {
    render(
      <Harness
        {...props({
          source: { ...props().source, blockedReason: "Dòng tiền đã hủy" },
        })}
      />,
    );
    expect(screen.getByText("Dòng tiền đã hủy")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("đứng từ hóa đơn thì đổi nhãn tìm kiếm và khóa dòng chỉ đọc", () => {
    render(
      <Harness
        {...props({
          perspective: "target",
          items: [
            {
              id: "a1",
              targetId: "v9",
              code: "BNK-9",
              issueDate: null,
              partnerName: null,
              totalAmount: 10,
              invoiceRemaining: 0,
              amount: 10,
              origin: "V2",
              readOnly: true,
            },
          ],
        })}
      />,
    );
    expect(
      screen.getByPlaceholderText(/Mã giao dịch|Transaction code/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /(Gỡ|Remove) BNK-9/ }),
    ).not.toBeInTheDocument();
  });
});
