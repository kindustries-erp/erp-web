import { describe, expect, it } from "vitest";
import { buildInvoiceHistory } from "./invoiceHistory.helper";

const t = (key: string, fallback?: string) => fallback ?? key;
const entry = (patch = {}) => ({
  id: "a1",
  actionType: "INVOICE_UPDATE",
  actorEmail: "ketoan@example.com",
  message: null,
  status: "SUCCESS",
  createdAt: "2026-12-10T03:00:00Z",
  ...patch,
});

describe("buildInvoiceHistory", () => {
  it("gộp mốc tạo, duyệt hạch toán và nhật ký, mới nhất trước", () => {
    const items = buildInvoiceHistory(
      {
        invoice: {
          createdAt: "2026-12-01T03:00:00Z",
          updatedAt: "2026-12-10T03:00:01Z",
        },
        entries: [entry()],
        journal: { approvedAt: "2026-12-05T03:00:00Z", entryNo: "BT-1" },
      },
      t,
    );
    // Cập nhật cuối chính là thao tác trong nhật ký nên không lặp lại.
    expect(items.map((item) => item.id)).toEqual(["a1", "posted", "created"]);
    expect(items[0].actor).toBe("ketoan@example.com");
  });

  it("chưa có nhật ký thì vẫn có mốc cập nhật và tạo", () => {
    const ids = (updatedAt: string) =>
      buildInvoiceHistory(
        {
          invoice: { createdAt: "2026-12-01T03:00:00Z", updatedAt },
          entries: [],
        },
        t,
      ).map((item) => item.id);
    expect(ids("2026-12-02T03:00:00Z")).toEqual(["updated", "created"]);
    expect(ids("2026-12-01T03:00:01Z")).toEqual(["created"]);
  });

  it("thao tác lỗi đánh dấu đỏ, đã có log tạo thì không thêm mốc tạo", () => {
    const items = buildInvoiceHistory(
      {
        invoice: { createdAt: "2026-12-10T03:00:00Z" },
        entries: [entry({ actionType: "INVOICE_CREATE", status: "FAILED" })],
      },
      t,
    );
    expect(items).toHaveLength(1);
    expect(items[0].variant).toBe("danger");
  });
});
