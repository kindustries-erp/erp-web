import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CashPostingSection } from "./CashPostingSection";
import type { CashPostingDraft } from "./CashPostingSection.type";

const t = (key: string, options?: Record<string, unknown>) =>
  options ? `${key}:${JSON.stringify(options)}` : key;

const base: CashPostingDraft = {
  keepEntry: false,
  isPosted: false,
  journalNo: null,
  summary: null,
};

const renderSection = (posting: CashPostingDraft, editMode: boolean) => {
  const onKeepEntryChange = vi.fn();
  render(
    <CashPostingSection
      posting={posting}
      editMode={editMode}
      accounts={[]}
      onKeepEntryChange={onKeepEntryChange}
      t={t}
    />,
  );
  return onKeepEntryChange;
};

describe("CashPostingSection", () => {
  it("chưa ghi sổ: không cho soạn bút toán", () => {
    renderSection(base, true);
    expect(screen.queryByRole("switch")).toBeNull();
    expect(
      screen.getByText("v2.bankStatements.cashDetail.posting.notPosted"),
    ).toBeTruthy();
  });

  it("đã ghi sổ, đang sửa: cho gỡ bút toán", () => {
    const onChange = renderSection(
      { ...base, keepEntry: true, isPosted: true },
      true,
    );
    fireEvent.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it("nút mở Nhật ký chung đổi đường dẫn", () => {
    const push = vi.spyOn(window.history, "pushState");
    renderSection(base, false);
    fireEvent.click(
      screen.getByRole("button", { name: /posting\.openJournal/ }),
    );
    expect(push).toHaveBeenCalledWith(null, "", "/journal-entries-finance");
  });
});
