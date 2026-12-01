/**
 * Chữ (en) của phiên bản sơ đồ Garage Hub và bản 01/12/2026 (hoa hồng KGara theo đơn).
 * Gộp vào nhánh `workflow` của locale garage bằng `mergeLocaleTree`.
 */
export const GARAGE_WORKFLOW_VERSIONS_EN = {
  toolbar: {
    versionLabel: "Version:",
  },
  version: {
    current: "current",
    oldNotice:
      "Viewing an old version. Rules in this version may have changed:",
    backToCurrent: "Back to current version",
  },
  versions: {
    v20261201: {
      label: "Version 01/12/2026",
      summary:
        "Adds per-order KGara commissions: payment contents 6.1, 6.2, 6.3 and the review list",
    },
    v20261019: {
      label: "Version 19/10/2026",
      summary: "Initial diagram: workshop, cash flow, debts, OPEX, P&L",
    },
  },
  endUser: {
    nodes: {
      hc: {
        title: "Per-order KGara commission (6.1 / 6.2 / 6.3)",
        badge1: "Must be linked to a service order",
        badge2: "6.1, 6.2: settle the matching commission line",
        badge3: "6.3 general commission: not in payables yet",
        badge4: "Paying above the remaining amount: warning",
      },
    },
    edges: {
      ee17: "Paid: settle commission line",
    },
  },
  guide: {
    endUser: {
      commission: {
        title: "Per-order KGara commissions",
        p1: "Each completed service order can carry three commissions taken from KGara. The system shows all three in the list, quote, order details and Excel file.",
        broker: {
          term: "Broker commission",
          text: "Taken from the KGara broker commission. Already included in the order cost. Becomes its own payable line in debts.",
          example:
            "Order GR-PDV2610-0001 has a broker commission of 21,875,000: debts get a broker line of 21,875,000 and the supplier part drops by the same amount.",
        },
        assessor: {
          term: "Assessor commission",
          text: "Taken from the KGara insurance commission. Already included in the order cost. Becomes its own payable line in debts.",
          example:
            "An order with an assessor commission of 500,000: debts get an extra assessor line of 500,000; the order's total payable is unchanged.",
        },
        general: {
          term: "General commission",
          text: 'The "Commission cost" on the KGara printout. The system adds it to the order cost and deducts it from profit; for now it is not part of payables. Customer and insurer receivables keep the KGara figures; the general commission shows as "unassigned".',
          example:
            "Order GR-PDV2610-0004 has a general commission of 9,302,000: cost becomes 59,302,000 and profit 22,998,000; the supplier payable stays 50,000,000.",
        },
        b1: "Pay per-order commissions with payment contents 6.1. Broker commission, 6.2. Assessor commission, 6.3. General commission. The payment voucher must be linked to a service order; it cannot be saved if that order has no such commission.",
        b2: "Paid 6.1 and 6.2 vouchers settle exactly the commission line of that type. Paying more than the remaining amount shows a warning and debts are settled only up to the commission. 6.3 vouchers are recorded but do not settle debts yet.",
        b3: "Paying a per-order commission with another payment content leaves the commission line unpaid; that money counts toward the supplier.",
        b4: "The supplier payable of an order equals the payable cost minus the assessor and broker commissions. Regular payments above the supplier part do not count as commission paid. The Payables screen (grouped by plate number) includes the commission lines.",
        b5: 'Gross profit and the P&L of every month already deduct the general commission; the P&L has a line "Of which: general commission (KGara)".',
        b1ex: "Paying the 21,875,000 broker commission of order GR-PDV2610-0001: create a payment voucher with content 6.1 and pick that service order.",
        b2ex: "Broker commission has 2,000,000 left and a 6.1 voucher of 2,500,000 is created: the system warns; the broker line goes to 0 and the extra 500,000 settles nothing else.",
        b3ex: "Paying a broker commission with a regular payment content: the broker line stays unpaid and the supplier shows as overpaid.",
        b4ex: "Payable cost 136,170,000 and broker commission 21,875,000: supplier payable 114,295,000.",
        b5ex: "A month with 20 orders and 30,053,490 of general commission: that month's gross profit drops by exactly 30,053,490.",
      },
      commissionReview: {
        title: "Old data and the commission review list",
        b1: "Orders completed before 01/07/2026 count as settled: no commission debt is created.",
        b2: "From 01/07/2026, orders whose debts are fully paid have the commission split out of the amount paid automatically; the total paid does not change.",
        b3: 'Remaining items are in the review Excel file (sheet "Danh sách kiểm"). Each row is one commission type of one order; the Reason column explains why the system could not decide.',
        b4: "In the Result column choose one of: CHƯA TRẢ (unpaid); ĐÃ TRẢ TRONG TIỀN ĐÃ CHI (paid within amounts already paid: split out, total paid unchanged); ĐÃ TRẢ NGOÀI (paid outside: added to the amount paid, no voucher created, cash and P&L unchanged). Leave blank for unpaid.",
        b5: 'Write the payment date as dd/mm/yyyy. Do not edit, delete or add columns or rename the sheet. "Supplier overpaid" rows are for reference only. The "Tự tách (chỉ xem)" (auto-split, read only) sheet lists the amounts the system split automatically. Send the file back when done, possibly in several batches; invalid rows are returned for correction. To change results already imported, ask for the whole batch to be undone and imported again. Until the file is imported, the listed amounts show as still payable.',
        b1ex: "An order completed on 15/06/2026 with a broker commission: no commission debt line and not on the review list.",
        b2ex: "An order fully paid 30,000,000 including a 3,000,000 broker commission: split into supplier 27,000,000 and broker 3,000,000, both paid.",
        b3ex: 'Reason "the order has paid only part of the payable cost": the accountant must confirm whether the commission was paid.',
        b4ex: "A general commission of 9,302,000 paid in cash outside the system: choose ĐÃ TRẢ NGOÀI and enter the payment date.",
        b5ex: "Write the payment date 05/10/2026; writing 5/10 or a date that does not exist sends the row back.",
      },
      rules: {
        b2v20261201:
          "Sales commission, workshop commission and HHBH are not offset against service order debts. Per-order KGara commissions paid with contents 6.1 and 6.2 settle exactly the order's commission line.",
        b8v20261201:
          "Per-order commission payments must use content 6.1, 6.2 or 6.3 and be linked to a service order.",
        b2v20261201ex:
          "A 6.1 voucher of 2,000,000 for an order with a 2,000,000 broker commission: the broker line goes to 0. A 5. Sales commission voucher settles no line.",
        b8v20261201ex:
          "A commission payment voucher not linked to a service order: the system refuses to save it.",
      },
    },
    dev: {
      commission: {
        title: "Per-order KGara commissions",
        b1: "V1 computes at read time: erp-api/src/kgara-api-core/utils/kgara-commission.util.ts and its SQL twin kgara-commission.sql.ts (kept in sync by kgara-commission.parity). kgara_* columns are not overwritten.",
        b2: "V2 has its own rules in cases-garage/rules/case-commission.rules.ts; column kgara_commission_amount stores the general commission included in cost.",
        b3: "The ledger has COMMISSION_BROKER and COMMISSION_ASSESSOR lines; the SUPPLIER line = payable cost minus both. Commission allocations are recomputed by LegacyAllocationSyncService.syncCase every time.",
        b4: "Settled amounts for old data live in commission_settlements_garage (WITHIN_PAID, OUTSIDE; sources AUTO_SPLIT, ACCOUNTANT_LIST; undone by batch_id).",
        b5: "Data run: debts-flow-garage/scripts/fix-garage-commission.sh <env file> <step>, in the order reclassify → cases → split → import → ledger → verify.",
        b1ex: "A new screen reading recorded cost must use caseCostSql or adjustRecordedCost, otherwise the kgara-commission.scan spec fails.",
        b2ex: "A V2 order with a cost override keeps the overridden figure, adds no general commission and has a single supplier line.",
        b3ex: "Saving a 6.1 voucher linked to an order: GarageDebtsFlowService calls syncCase in the same transaction and the broker line drops at once.",
        b4ex: "Undo an accountant file batch: fix-garage-commission.sh <env> revert --batch=import-…, then run ledger again.",
        b5ex: "Running ledger before split makes auto-split orders show broker debt; keep the order.",
      },
    },
  },
};
