import { render, screen } from "@testing-library/react";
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

const renderDraft = (sourceRemaining: number) =>
  render(
    <NetoffDraftList
      lines={lines}
      summary={summarizeNetoffDraft(lines, sourceRemaining)}
      onAmountChange={vi.fn()}
      onRemove={vi.fn()}
    />,
  );

describe("NetoffDraftList", () => {
  it("không tự có nút cấn trừ (nút nằm ở footer drawer)", () => {
    renderDraft(100);
    expect(screen.getByRole("textbox")).toHaveValue("80");
    expect(
      screen.queryByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    ).toBeNull();
  });

  it("vượt dòng tiền thì báo lỗi", () => {
    renderDraft(50);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
