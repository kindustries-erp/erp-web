import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ProcurementRequestRow } from "../../../procurement.types";
import { ProcurementRequestContentCell } from "./ProcurementRequestContentCell";

const t = (_: string, fallback: string) => fallback;
const show = (row: Partial<ProcurementRequestRow>, onRow = vi.fn()) => {
  const list = vi
    .fn()
    .mockResolvedValue({ items: [], categories: [], policy: null });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <div onDoubleClick={onRow}>
        <ProcurementRequestContentCell
          row={{ id: "r1", requestNo: "PR-1", ...row } as ProcurementRequestRow}
          t={t}
          attachments={{
            api: () => ({ basePath: "/x", list }) as never,
            maxFiles: 5,
          }}
        />
      </div>
    </QueryClientProvider>,
  );
  return { list, onRow };
};

describe("ProcurementRequestContentCell", () => {
  it("không tệp không dòng thì —", () => {
    show({});
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("hiện số dòng, tổng; bấm tệp mở modal và không mở drawer của dòng", () => {
    const { list, onRow } = show({
      attachmentCount: 2,
      lineCount: 3,
      estimatedTotal: "1500",
    });
    expect(screen.getByText(/3 dòng · 1\.500/)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Xem tệp đính kèm (2)" }),
    );
    expect(list).toHaveBeenCalled();
    fireEvent.doubleClick(screen.getByRole("dialog"));
    expect(onRow).not.toHaveBeenCalled();
  });
});
