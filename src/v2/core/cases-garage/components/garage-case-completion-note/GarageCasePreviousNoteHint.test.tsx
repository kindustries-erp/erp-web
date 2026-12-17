import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GarageCasePreviousNoteHint } from "./GarageCasePreviousNoteHint";

const note = {
  note: "Má phanh trước còn mỏng\nDầu động cơ sắp tới hạn",
  caseId: "c0",
  caseCode: "VV-20261216-017",
  completedAt: null,
};

describe("GarageCasePreviousNoteHint", () => {
  it("hiện nội dung nhiều dòng và mã phiếu cũ", () => {
    render(<GarageCasePreviousNoteHint note={note} />);
    const hint = screen.getByTestId("garage-case-previous-note");
    expect(hint.textContent).toContain("Ghi chú lần trước");
    expect(hint.textContent).toContain("VV-20261216-017");
    expect(hint.textContent).toContain("Dầu động cơ sắp tới hạn");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("có onOpenCase thì bấm mã phiếu mở phiếu cũ theo id", () => {
    const onOpenCase = vi.fn();
    render(<GarageCasePreviousNoteHint note={note} onOpenCase={onOpenCase} />);
    fireEvent.click(
      screen.getByRole("button", { name: "Mở phiếu VV-20261216-017" }),
    );
    expect(onOpenCase).toHaveBeenCalledWith("c0");
  });
});
