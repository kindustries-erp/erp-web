import { describe, expect, it } from "vitest";
import {
  estimateTraceNodeDimensions,
  extractNodeBreakdownSections,
  extractNodeDetailRows,
  NODE_COLLAPSED_HEIGHT,
  NODE_GARAGE_COLLAPSED_HEIGHT,
  NODE_INVOICE_COLLAPSED_HEIGHT,
  NODE_INVOICE_WING_MIN_HEIGHT,
} from "./traceability.node-size";
import {
  TraceabilityLayoutDirection,
  type TraceabilityNode,
} from "../types/traceability.type";

const baseNode = (over: Partial<TraceabilityNode> = {}): TraceabilityNode => ({
  id: "case-1",
  docType: "GARAGE_CASE",
  docNo: "GR-001",
  title: "Phiếu dịch vụ bảo dưỡng",
  partnerName: "Công ty A",
  amount: 5000000,
  status: "Hoàn thành",
  isCurrent: true,
  depth: 0,
  hasPermission: true,
  restricted: false,
  requiredResource: "garage",
  ...over,
});

const t = (key: string) => key;

describe("extractNodeDetailRows", () => {
  it("extracts up to 5 concise core financial rows for GARAGE_CASE inline expand", () => {
    const rows = extractNodeDetailRows(
      baseNode({
        metadata: {
          tienDaThanhToan: 3000000,
          tienConPhaiThanhToan: 2000000,
          doanhThu: 4500000,
          chiPhi: 3300000,
          loiNhuan: 1200000,
        },
      }),
      t,
    );

    expect(rows.map((r) => r.key)).toEqual([
      "revenue",
      "cost",
      "profit",
      "paid",
      "outstanding",
    ]);
    expect(rows.find((r) => r.key === "outstanding")?.tone).toBe("warning");
  });

  it("extracts pre-tax, VAT with %, and discount for INVOICE inline expand", () => {
    const rows = extractNodeDetailRows(
      baseNode({
        docType: "INVOICE",
        docNo: "2239",
        metadata: {
          preVatAmount: 1000000,
          vatRate: 10,
          vatAmount: 100000,
          discountAmount: 50000,
          serialNo: "C26TGA",
        },
      }),
      t,
    );
    expect(rows.map((r) => r.key)).toEqual([
      "preTax",
      "vat",
      "discount",
      "serialNo",
    ]);
    expect(rows.find((r) => r.key === "vat")?.value).toContain("(10%)");
  });

  it("returns no detail rows when the document is restricted", () => {
    const rows = extractNodeDetailRows(
      baseNode({ restricted: true, metadata: { tienDaThanhToan: 1000 } }),
      t,
    );
    expect(rows).toEqual([]);
  });
});

describe("extractNodeBreakdownSections", () => {
  it("groups receivable, payable and P&L sections for full detail modal", () => {
    const sections = extractNodeBreakdownSections(
      baseNode({
        metadata: {
          tienCoThue: 5000000,
          khachHangPhaiTra: 2000000,
          baoHiemPhaiTra: 3000000,
          tienDaThanhToan: 5000000,
          tienConPhaiThanhToan: 0,
          tongPhaiTra: 3000000,
          daChi: 1000000,
          conPhaiTra: 2000000,
          doanhThu: 4600000,
          chiPhi: 3000000,
          loiNhuan: 1600000,
        },
      }),
      t,
    );
    expect(sections.map((s) => s.key)).toEqual(["rec", "pay", "pnl"]);
  });

  it("stacks invoice financial breakdown rows in one straight vertical column", () => {
    const sections = extractNodeBreakdownSections(
      baseNode({
        docType: "INVOICE",
        amount: 5500000,
        metadata: {
          description: "Sửa chữa thân vỏ",
          serialNo: "C26TGA",
          preVatAmount: 5000000,
          vatRate: 10,
          vatAmount: 500000,
          discountAmount: 0,
        },
      }),
      t,
    );
    expect(sections.map((s) => s.key)).toEqual(["invoice", "invoiceAmounts"]);
    const amounts = sections[1].rows;
    expect(amounts.map((r) => r.key)).toEqual([
      "preTax",
      "vat",
      "disc",
      "total",
    ]);
    expect(amounts.every((r) => r.fullWidth)).toBe(true);
  });
});

describe("estimateTraceNodeDimensions", () => {
  it("uses docType-specific collapsed heights and expands height by detail rows", () => {
    const garage = baseNode({
      metadata: { tienDaThanhToan: 3000000, tienConPhaiThanhToan: 0 },
    });
    const inv = baseNode({ docType: "INVOICE" });
    const bank = baseNode({ docType: "BANK_TXN" });

    expect(estimateTraceNodeDimensions(garage, false).height).toBe(
      NODE_GARAGE_COLLAPSED_HEIGHT,
    );
    expect(estimateTraceNodeDimensions(inv, false).height).toBe(
      NODE_INVOICE_COLLAPSED_HEIGHT,
    );
    expect(estimateTraceNodeDimensions(bank, false).height).toBe(
      NODE_COLLAPSED_HEIGHT,
    );

    const expandedGarageH = estimateTraceNodeDimensions(
      garage,
      true,
      TraceabilityLayoutDirection.HORIZONTAL,
    );
    expect(expandedGarageH.height).toBeGreaterThanOrEqual(
      NODE_GARAGE_COLLAPSED_HEIGHT,
    );
    expect(expandedGarageH.width).toBe(660);

    const expandedInvH = estimateTraceNodeDimensions(
      inv,
      true,
      TraceabilityLayoutDirection.HORIZONTAL,
    );
    expect(expandedInvH.width).toBe(640);
    expect(expandedInvH.height).toBe(NODE_INVOICE_WING_MIN_HEIGHT);

    const expandedGarageV = estimateTraceNodeDimensions(
      garage,
      true,
      TraceabilityLayoutDirection.VERTICAL,
    );
    expect(expandedGarageV.width).toBe(300);
    expect(expandedGarageV.height).toBeGreaterThan(
      NODE_GARAGE_COLLAPSED_HEIGHT,
    );
  });
});
