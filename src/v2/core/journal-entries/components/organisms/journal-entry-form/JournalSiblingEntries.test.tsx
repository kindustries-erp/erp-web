import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JournalSiblingEntries } from "./JournalSiblingEntries";

const t = (key: string) => key.split(".").slice(-2).join(".");
const sibling = {
  id: "e0",
  entryNo: null,
  status: "PENDING" as const,
  invoiceFlag: 0,
  totalAmount: 300000,
};

describe("JournalSiblingEntries", () => {
  it("không có bút toán cặp thì không hiện gì", () => {
    const { container } = render(
      <JournalSiblingEntries t={t} entry={{ status: "PENDING" }} />,
    );
    expect(container.innerHTML).toBe("");
  });

  it("hiện sổ của bút toán cặp và mở được bút toán đó", async () => {
    const onOpenEntry = vi.fn();
    render(
      <JournalSiblingEntries
        t={t}
        entry={{ status: "PENDING", siblings: [sibling] }}
        onOpenEntry={onOpenEntry}
      />,
    );
    expect(screen.getByText(/books\.0/)).toBeDefined();
    expect(screen.queryByText("siblings.pendingNotice")).toBeNull();
    await userEvent.click(screen.getByRole("button"));
    expect(onOpenEntry).toHaveBeenCalledWith("e0");
  });

  it("bút toán này đã ghi sổ mà bút toán cặp còn chờ duyệt thì nhắc", () => {
    render(
      <JournalSiblingEntries
        t={t}
        entry={{ status: "POSTED", siblings: [sibling] }}
      />,
    );
    expect(screen.getByText("siblings.pendingNotice")).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
