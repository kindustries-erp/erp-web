import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { summarizeNetoffDraft } from "../../../domain/rules/netoffDraft.rule";
import { NetoffDraftList } from "./NetoffDraftList";

const lines = [
  {
    targetId: "i1",
    code: "HD-1",
    partnerName: null,
    remaining: 100,
    amount: 80,
  },
];

const renderDraft = (sourceRemaining: number) => {
  const onSubmit = vi.fn();
  render(
    <NetoffDraftList
      lines={lines}
      summary={summarizeNetoffDraft(lines, sourceRemaining)}
      onAmountChange={vi.fn()}
      onRemove={vi.fn()}
      onSubmit={onSubmit}
    />,
  );
  return onSubmit;
};

describe("NetoffDraftList", () => {
  it("hợp lệ thì gửi được", async () => {
    const onSubmit = renderDraft(100);
    await userEvent.click(
      screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    );
    expect(onSubmit).toHaveBeenCalled();
  });

  it("vượt dòng tiền thì báo lỗi và khóa nút", () => {
    renderDraft(50);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    ).toBeDisabled();
  });
});
