import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../cashflowManagement.locale";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

const gapsQuery = vi.hoisted(() => vi.fn());
vi.mock("../../api/queries/useCashflowImportQueries", () => ({
  useCashflowStatementGapsQuery: gapsQuery,
}));

import { CashflowImportAccount } from "./CashflowImportDrawer.account";
import type { useCashflowImportDrawer } from "./CashflowImportDrawer.hook";

const account = {
  id: "acc",
  name: "Quỹ ĐT",
  lastUploadDate: "2026-12-01T02:00:00.000Z" as string | undefined,
  lastStatementDate: "2026-11-30T02:00:00.000Z",
};

function Harness({ selected }: { selected?: Partial<typeof account> }) {
  const { t } = useV2Translation();
  const current = { ...account, ...selected };
  const state = {
    t,
    accounts: [account],
    accountId: current.id,
    account: current,
    setAccountId: vi.fn(),
  } as unknown as ReturnType<typeof useCashflowImportDrawer>;
  return (
    <CashflowImportAccount state={state} sourceType="CASH" disabled={false} />
  );
}

describe("CashflowImportAccount", () => {
  beforeEach(() => gapsQuery.mockReturnValue({ data: undefined }));

  it("chọn tài khoản thì hiện khoảng đang thiếu", () => {
    gapsQuery.mockReturnValue({
      data: {
        status: "GAPS",
        gaps: [
          {
            kind: "BETWEEN",
            fromDate: "2026-09-30",
            toDate: "2026-11-01",
            amount: 5,
          },
        ],
      },
    });
    render(<Harness />);
    expect(gapsQuery).toHaveBeenCalledWith("CASH", "acc");
    expect(screen.getByTestId("statement-gaps").textContent).toContain(
      "30/09/2026",
    );
  });

  it("đủ sao kê thì không hiện cảnh báo nào", () => {
    gapsQuery.mockReturnValue({ data: { status: "COMPLETE", gaps: [] } });
    render(<Harness />);
    expect(screen.queryByTestId("statement-gaps")).toBeNull();
    expect(screen.queryByText(/Chưa dò được/)).toBeNull();
  });

  it("không có số dư hoặc lỗi tải thì nói là chưa dò được", () => {
    gapsQuery.mockReturnValue({ data: { status: "NO_BALANCE", gaps: [] } });
    const { unmount } = render(<Harness />);
    expect(screen.getByText(/không có số dư/)).toBeInTheDocument();
    unmount();
    gapsQuery.mockReturnValue({ isError: true });
    render(<Harness />);
    expect(screen.getByText(/Chưa dò được/)).toBeInTheDocument();
  });

  it("chưa import lần nào thì không nhắc chuyện dò", () => {
    gapsQuery.mockReturnValue({ data: { status: "NO_BALANCE", gaps: [] } });
    render(<Harness selected={{ lastUploadDate: undefined }} />);
    expect(screen.queryByText(/không có số dư/)).toBeNull();
  });
});
