import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render as rtlRender, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { FlowResult } from "@/v2/shared/api/flowResult";

import { NetoffPanel } from "./NetoffPanel";
import { useNetoffDraft } from "./NetoffPanel.hook";
import type { NetoffPanelProps } from "./NetoffPanel.type";

type HarnessProps = Omit<NetoffPanelProps, "draft"> & {
  onAllocate: () => Promise<boolean>;
  onPreview: () => Promise<FlowResult<unknown>>;
};

const render = (ui: React.ReactElement) =>
  rtlRender(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>,
  );

const previewResult = (
  over: Partial<FlowResult<unknown>> = {},
): FlowResult<unknown> => ({
  operation: "netoff.apply",
  dryRun: true,
  replayed: false,
  data: null,
  balances: [
    {
      ref: { type: "INVOICE", id: "i1", code: "HD-1" },
      total: 70,
      used: 0,
      adding: 70,
      remaining: 0,
    },
  ],
  issues: [],
  ...over,
});

const confirmButton = () =>
  screen.findByRole("button", { name: /^(Cấn trừ|Net off)$/ });
/** Chọn HD-1 rồi mở hộp xác nhận. */
const openConfirm = async () => {
  await userEvent.click(
    screen.getByRole("button", { name: /(Chọn|Select) HD-1/ }),
  );
  await userEvent.click(screen.getByRole("button", { name: "footer" }));
};

/** Người gọi giữ phiếu nháp và đặt nút cấn trừ, như footer drawer. */
const Harness = ({ onAllocate, onPreview, ...panel }: HarnessProps) => {
  const draft = useNetoffDraft({
    sourceRemaining: panel.source.remaining,
    resetKey: panel.source.id,
    onPreview,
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
  onPreview: vi.fn().mockResolvedValue(previewResult()),
  onReverse: vi.fn(),
  onChangeAmount: vi.fn(),
  ...over,
});

describe("NetoffPanel", () => {
  it("chọn hóa đơn, xác nhận rồi mới gửi", async () => {
    const p = props();
    render(<Harness {...p} />);
    expect(p.onPreview).not.toHaveBeenCalled();
    await openConfirm();
    await waitFor(async () => expect(await confirmButton()).toBeEnabled());
    expect(p.onPreview).toHaveBeenCalledWith([{ targetId: "i1", amount: 70 }]);
    expect(
      screen.getByRole("table", { name: /Số dư sau lệnh|Balances after/ }),
    ).toHaveTextContent("+70 đ");
    expect(p.onAllocate).not.toHaveBeenCalled();
    await userEvent.click(await confirmButton());
    expect(p.onAllocate).toHaveBeenCalledWith([{ targetId: "i1", amount: 70 }]);
  });

  it("đang chạy thử thì chưa cho gửi", async () => {
    render(<Harness {...props({ onPreview: () => new Promise(() => {}) })} />);
    await openConfirm();
    expect(await confirmButton()).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(
      /Đang kiểm tra số dư|Checking balances/,
    );
  });

  it("server báo lỗi khi chạy thử thì hiện lỗi và khóa nút gửi", async () => {
    const p = props({
      onPreview: vi.fn().mockResolvedValue(
        previewResult({
          issues: [
            {
              code: "OVER_TARGET",
              severity: "error",
              message: "HD-1: vượt số còn phải cấn",
              ref: null,
              rowNumber: 1,
            },
          ],
        }),
      ),
    });
    render(<Harness {...p} />);
    await openConfirm();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "HD-1: vượt số còn phải cấn",
    );
    expect(await confirmButton()).toBeDisabled();
  });

  it("chỉ có cảnh báo thì vẫn gửi được", async () => {
    const issue = {
      code: "W",
      severity: "warning" as const,
      message: "Khác đối tượng",
      ref: null,
      rowNumber: null,
    };
    render(
      <Harness
        {...props({
          onPreview: vi
            .fn()
            .mockResolvedValue(previewResult({ issues: [issue] })),
        })}
      />,
    );
    await openConfirm();
    expect(await screen.findByText("Khác đối tượng")).toBeInTheDocument();
    expect(await confirmButton()).toBeEnabled();
  });

  it("chạy thử hỏng thì báo lỗi; mở lại hộp thì hỏi server lần nữa", async () => {
    const onPreview = vi
      .fn()
      .mockRejectedValueOnce({
        response: { data: { message: "Không có quyền" } },
      })
      .mockResolvedValue(previewResult());
    render(<Harness {...props({ onPreview })} />);
    await openConfirm();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Không có quyền",
    );
    expect(await confirmButton()).toBeDisabled();
    await userEvent.click(
      screen.getByRole("button", { name: /^(Hủy|Cancel)$/ }),
    );
    await userEvent.click(screen.getByRole("button", { name: "footer" }));
    await waitFor(async () => expect(await confirmButton()).toBeEnabled());
    expect(onPreview).toHaveBeenCalledTimes(2);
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
