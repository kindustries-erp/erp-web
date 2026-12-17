import { describe, expect, it } from "vitest";
import { caseDetail } from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  linkedInvoice,
  settlement,
} from "../garage-case-financials/mocks/garageCaseFinancials.fixture";
import { buildGarageCaseHistory } from "./garageCaseHistory.helper";

const t = (key: string) => key;

describe("buildGarageCaseHistory", () => {
  it("gộp mốc phiếu, hóa đơn, thu chi, mới nhất trên; bỏ mốc thiếu ngày", () => {
    const items = buildGarageCaseHistory(
      caseDetail({
        receivedAt: null,
        issuedAt: "2026-11-01T08:00:00+07:00",
        startedAt: null,
        completedAt: "2026-11-10T08:00:00+07:00",
        deliveredAt: null,
        updatedAt: "2026-11-25T08:00:00+07:00",
      }),
      [settlement({ transDate: "2026-11-20" })],
      [linkedInvoice({ createdAt: "2026-11-21T03:00:00.000Z" })],
      t,
    );
    expect(items.map((item) => item.id)).toEqual([
      "updated",
      "invoice-link-1",
      "settlement-st-1",
      "completed",
      "received",
    ]);
    expect(items[items.length - 1].timestamp).toContain("01/11/2026");
  });

  it("mốc cập nhật không gọi là đồng bộ KGara", () => {
    const [first] = buildGarageCaseHistory(caseDetail(), [], [], t);
    expect(first.action).toBe("v2.garageCaseHistory.event.updated");
  });

  it("khoản thu không có ngày giao dịch thì dùng ngày ghi nhận", () => {
    const items = buildGarageCaseHistory(
      caseDetail(),
      [settlement({ transDate: null, createdAt: "2026-12-05T03:00:00.000Z" })],
      [],
      t,
    );
    expect(items[0].id).toBe("settlement-st-1");
    expect(items[0].details).toContain("1.000.000");
  });
});
