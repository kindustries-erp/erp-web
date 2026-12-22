import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ approve: vi.fn() }));
vi.mock("../api/journalEntriesApi", () => ({ journalEntriesV2Api: api }));

import "../journalEntries.locale";
import { JournalFlowDialogs } from "./JournalFlowDialogs";
import { useJournalFlow } from "./useJournalFlow";

const ACCEPT_STALE = /Duyệt dù lệch nguồn|Approve despite/;
const issue = (id: string, code: string, message: string) => ({
  code,
  severity: "warning",
  message,
  ref: { type: "JOURNAL_ENTRY", id, code: null },
  rowNumber: null,
});

const Harness = ({ ids }: { ids: string[] }) => {
  const flow = useJournalFlow(vi.fn());
  return (
    <>
      <button onClick={() => flow.runApprove(ids)}>start</button>
      <JournalFlowDialogs flow={flow} />
    </>
  );
};
const approve = async (ids: string[]) => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Harness ids={ids} />
    </QueryClientProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "start" }));
};

describe("JournalFlowDialogs kết quả duyệt", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chỉ duyệt lại bút toán lệch nguồn", async () => {
    api.approve.mockResolvedValueOnce({
      data: [
        { id: "e1", ok: false, entryNo: null },
        { id: "e2", ok: false, entryNo: null },
      ],
      issues: [
        issue("e1", "SOURCE_CHANGED", "Chứng từ nguồn đã đổi"),
        issue("e2", "TEMP_ACCOUNT", "Còn tài khoản tạm"),
      ],
    });
    await approve(["e1", "e2"]);
    await screen.findByText("Còn tài khoản tạm");
    api.approve.mockResolvedValueOnce({
      data: [{ id: "e1", ok: true, entryNo: "NKC-1" }],
      issues: [],
    });
    await userEvent.click(screen.getByRole("button", { name: ACCEPT_STALE }));
    await waitFor(() =>
      expect(api.approve).toHaveBeenLastCalledWith(["e1"], true),
    );
    await waitFor(() =>
      expect(screen.queryByText("Còn tài khoản tạm")).toBeNull(),
    );
  });

  it("không có bút toán lệch nguồn thì không hiện nút duyệt lại", async () => {
    api.approve.mockResolvedValueOnce({
      data: [{ id: "e2", ok: false, entryNo: null }],
      issues: [issue("e2", "UNBALANCED", "Bút toán chưa cân Nợ Có.")],
    });
    await approve(["e2"]);
    await screen.findByText("Bút toán chưa cân Nợ Có.");
    expect(screen.queryByRole("button", { name: ACCEPT_STALE })).toBeNull();
  });
});
