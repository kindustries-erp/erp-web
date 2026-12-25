import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { JournalSourceLink } from "./JournalSourceLink";

const t = (key: string) => key.split(".").pop() ?? key;
const open = vi.fn(() => true);

describe("JournalSourceLink", () => {
  beforeEach(() => {
    open.mockClear();
    useV2GlobalDocumentDrawerStore.setState({ openGlobalDocument: open });
  });

  it.each([
    ["GOODS_RECEIPT", "garage_stock_voucher", "PURCHASE_RECEIPT"],
    ["STOCK_RECEIPT", "garage_stock_voucher", "OTHER_RECEIPT"],
    ["STOCK_ISSUE", "garage_stock_voucher", "ISSUE"],
    ["STOCK_ADJUSTMENT", "garage_stock_voucher", "ADJUSTMENT"],
    ["STOCK_TRANSFER", "garage_stock_voucher", "TRANSFER"],
    ["SERVICE_CASE", "garage_case", undefined],
  ] as const)("%s mở đúng chứng từ", async (sourceType, docType, tabKey) => {
    render(
      <JournalSourceLink
        t={t}
        entry={{ sourceType, sourceId: "s1", reference: "CT-1" }}
      />,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(open).toHaveBeenCalledWith(
      tabKey
        ? { docType, tabKey, recordId: "s1" }
        : { docType, recordId: "s1" },
    );
  });

  it("bút toán nhập tay chỉ hiện nhãn", () => {
    render(
      <JournalSourceLink
        t={t}
        entry={{ sourceType: "MANUAL", sourceId: null, reference: null }}
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("MANUAL")).toBeDefined();
  });
});
