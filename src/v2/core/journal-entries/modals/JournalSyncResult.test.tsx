import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { JournalSyncResult } from "./JournalSyncResult";

describe("JournalSyncResult", () => {
  it("hiện số đếm từ data và chứng từ lỗi từ issues", () => {
    render(
      <JournalSyncResult
        t={(_, fallback) => fallback ?? ""}
        result={{
          operation: "posting.sync",
          dryRun: false,
          replayed: false,
          data: {
            created: 7,
            updated: 0,
            unchanged: 0,
            stale: 0,
            skippedRejected: 0,
            missingRules: 0,
          },
          balances: [],
          issues: [
            {
              code: "ITEM_FAILED",
              severity: "warning",
              message: "Lỗi hệ thống, vui lòng thử lại.",
              ref: { type: "INVOICE", id: "i1", code: "HD-12" },
              rowNumber: null,
            },
          ],
        }}
      />,
    );
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText(/HD-12/)).toBeInTheDocument();
  });
});
