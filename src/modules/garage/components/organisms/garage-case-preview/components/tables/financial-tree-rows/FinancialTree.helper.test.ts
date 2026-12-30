import { describe, it, expect } from "vitest";
import {
  buildReceivablesTreeItems,
  buildCostTreeItems,
} from "./FinancialTree.helper";

const mockT = ((k: string, opts?: any) => {
  if (typeof opts === "string") return opts;
  if (opts && typeof opts === "object" && opts.defaultValue) {
    return opts.defaultValue;
  }
  return k;
}) as any;

describe("FinancialTree.helper", () => {
  describe("buildReceivablesTreeItems", () => {
    it("builds 1 parent target row and child rows for invoices and settlements", () => {
      const caseData = {
        tienCoThue: 1296000,
        tienThanhToanKh: 1296000,
        tienThanhToanBh: 0,
      };

      const activeLinkedInvoices = [
        {
          id: "inv-1",
          direction: "OUT",
          invoiceNo: "375",
          totalAmount: 1000000,
          invoiceDate: "2026-10-02",
          buyerName: "Công ty ABC",
          isPending: true,
        },
      ];

      const activeSettlements = [
        {
          id: "set-1",
          settlementType: "RECEIPT",
          sourceChannel: "OFF_SYSTEM_MANUAL",
          amount: 296000,
          transDate: "2026-10-03",
          partnerName: "Khách lẻ",
          isPending: false,
        },
      ];

      const rows = buildReceivablesTreeItems(
        caseData,
        activeSettlements,
        activeLinkedInvoices,
        mockT,
      );

      // Dòng tổng, một khoản tiền, một hóa đơn chưa có đủ tiền
      expect(rows).toHaveLength(3);

      const parent = rows[0];
      expect(parent.rowType).toBe("PARENT_TARGET");
      expect(parent.amount).toBe(1296000);
      expect(parent.settledAmount).toBe(296000);
      expect(parent.remainingAmount).toBe(1000000);

      expect(rows[1]).toMatchObject({
        iconType: "CASH",
        amount: 296000,
        isCash: true,
        statuses: ["NOT_NETTED"],
        invoices: [{ invoiceNo: "375", amount: 296000, sourceId: "inv-1" }],
      });
      expect(rows[2]).toMatchObject({
        iconType: "INVOICE",
        amount: 704000,
        isUnpaid: true,
        isPending: true,
        statuses: ["UNPAID"],
      });
      expect(rows[2].invoices?.[0].sourceId).toBeUndefined();
    });

    it("displays insurance allocation subtitle when tienThanhToanBh > 0", () => {
      const caseData = {
        tienCoThue: 10000000,
        tienThanhToanKh: 2000000,
        tienThanhToanBh: 8000000,
      };

      const rows = buildReceivablesTreeItems(caseData, [], [], mockT);
      expect(rows[0].subTitle).toContain("2.000.000");
      expect(rows[0].subTitle).toContain("8.000.000");
    });
  });

  describe("buildCostTreeItems", () => {
    it("builds 1 parent cost row and child rows", () => {
      const totalCostAmount = 1200000;
      const activeLinkedInvoices = [
        {
          id: "inv-in-1",
          direction: "IN",
          invoiceNo: "1122",
          totalAmount: 500000,
          invoiceDate: "2026-10-01",
          sellerName: "Nhà cung cấp XYZ",
        },
      ];
      const activeSettlements = [
        {
          id: "set-cost-1",
          settlementType: "PAYMENT",
          sourceChannel: "OFF_SYSTEM_MANUAL",
          amount: 700000,
          transDate: "2026-10-02",
          partnerName: "Thợ gia công",
        },
      ];

      const rows = buildCostTreeItems(
        totalCostAmount,
        activeSettlements,
        activeLinkedInvoices,
        mockT,
      );

      expect(rows).toHaveLength(3);
      expect(rows[0].rowType).toBe("PARENT_TARGET");
      expect(rows[0].amount).toBe(1200000);
      expect(rows[0].settledAmount).toBe(700000);
      expect(rows[0].remainingAmount).toBe(500000);

      expect(rows[1]).toMatchObject({
        amount: 700000,
        statuses: ["NO_INVOICE"],
        invoices: [],
      });
      expect(rows[2]).toMatchObject({ amount: 500000, statuses: ["UNPAID"] });
    });
  });

  describe("đối soát từng khoản tiền", () => {
    const receipt = (id: string, amount: number, extra = {}) => ({
      id,
      settlementType: "RECEIPT",
      sourceChannel: "ON_SYSTEM",
      amount,
      voucherCode: `PT-${id}`,
      bankTransactionId: `txn-${id}`,
      referenceNumber: `FT-${id}`,
      ...extra,
    });
    const out = (id: string, totalAmount: number, extra = {}) => ({
      id: `link-${id}`,
      invoiceId: id,
      linkType: "OUT",
      invoiceNo: id,
      totalAmount,
      ...extra,
    });
    const rowsOf = (settlements: any[], invoices: any[], total = 1000) =>
      buildReceivablesTreeItems(
        { tienCoThue: total },
        settlements,
        invoices,
        mockT,
      ).slice(1);

    it("hóa đơn sao kê đang cấn nằm cùng dòng tiền", () => {
      const [row, ...rest] = rowsOf(
        [
          receipt("1", 1000, {
            invoices: [{ id: "A", invoiceNo: "A", amount: 1000, inCase: true }],
          }),
        ],
        [out("A", 1000)],
      );
      expect(row).toMatchObject({
        title: "PT-1",
        statement: { id: "txn-1", code: "FT-1" },
        statuses: ["MATCHED"],
        invoices: [{ invoiceNo: "A", amount: 1000, sourceId: "link-A" }],
      });
      expect(rest).toEqual([]);
    });

    it("chưa cấn: khớp đúng số tiền trước, rồi cùng người trả", () => {
      const rows = rowsOf(
        [
          receipt("1", 300),
          receipt("2", 700, { payerType: "BH", bankTransactionId: null }),
        ],
        [out("A", 700, { payer: "BH" }), out("B", 300)],
      );
      expect(rows.map((r) => [r.invoices?.[0].invoiceNo, r.statuses])).toEqual([
        ["B", ["NOT_NETTED"]],
        ["A", ["NO_STATEMENT", "NOT_NETTED"]],
      ]);
    });

    it("hóa đơn không thuộc phiếu: vẫn hiện, vẫn báo thiếu hóa đơn", () => {
      const [row] = rowsOf(
        [
          receipt("1", 1000, {
            invoices: [
              { id: "X", invoiceNo: "X", amount: 1000, inCase: false },
            ],
          }),
        ],
        [],
      );
      expect(row.statuses).toEqual(["NO_INVOICE"]);
      expect(row.invoices).toEqual([
        { invoiceId: "X", invoiceNo: "X", amount: 1000, inCase: false },
      ]);
    });

    it("phiếu chi không đoán hóa đơn khi khác số tiền", () => {
      const rows = buildCostTreeItems(
        1000,
        [{ ...receipt("1", 400), settlementType: "PAYMENT" }],
        [{ ...out("A", 600), linkType: "IN" }],
        mockT,
      ).slice(1);
      expect(rows.map((r) => r.statuses)).toEqual([["NO_INVOICE"], ["UNPAID"]]);
    });
  });

  describe("phải trả và hoa hồng", () => {
    const payment = {
      id: "p-1",
      settlementType: "PAYMENT",
      amount: 20000000,
    };

    it("tổng phải trả trừ HH chung, đã chi cộng hoa hồng đã trả và trừ chi vượt", () => {
      const rows = buildCostTreeItems(59302000, [payment], [], mockT, {
        generalCommission: 9302000,
        commissionPaid: 5000000,
        supplierExcess: 1000000,
      });

      expect(rows[0].amount).toBe(50000000);
      expect(rows[0].settledAmount).toBe(24000000);
      expect(rows[0].remainingAmount).toBe(26000000);
      const notes = rows.slice(2);
      expect(notes.map((row) => [row.id, row.amount])).toEqual([
        ["cost_commission_paid", 5000000],
        ["cost_supplier_excess", 1000000],
        ["cost_general_commission", 9302000],
      ]);
      expect(notes.every((row) => row.isNote)).toBe(true);
    });

    it("không có hoa hồng thì giữ nguyên số và không thêm dòng", () => {
      const rows = buildCostTreeItems(1000, [], [], mockT);

      expect(rows).toHaveLength(1);
      expect(rows[0].remainingAmount).toBe(1000);
    });

    it("phải thu giữ số KGara và ghi thêm HH chung chưa phân bên", () => {
      const [parent] = buildReceivablesTreeItems(
        {
          tienCoThue: 88884000,
          phaiThuChuaPhanBen: 9302000,
          rawData: { TienThanhToanKH: 0, TienThanhToanBH: 79582000 },
        },
        [],
        [],
        mockT,
      );

      expect(parent.amount).toBe(88884000);
      expect(parent.subTitle).toContain("HH chung chưa phân bên: 9.302.000");
      expect(parent.subTitle).toContain("BH: 79.582.000");
    });
  });
});
