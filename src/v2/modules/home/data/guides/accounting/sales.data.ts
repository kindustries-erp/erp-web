import { Receipt } from "lucide-react";
import { ProcessGuideNodeKind as Kind } from "@/v2/core/process-guide";
import type { GuideFlowDef } from "../guide.type";
import {
  classifySalesInvoice,
  importStatement,
  netoffCashflow,
  syncInvoices,
  viewDebts,
} from "./accountingGuide.links.data";

/** Bán ra và thu tiền. Lời ở `sales.text.data.ts`. */
export const SALES_GUIDE: GuideFlowDef = {
  id: "sales",
  icon: Receipt,
  diagram: {
    lanes: [{ id: "accountant" }, { id: "system", auto: true }],
    phases: ["document", "classify", "money", "netoff", "debt", "done"],
    nodes: [
      { id: "get", kind: Kind.ACTION, col: 0, lane: "accountant" },
      { id: "owe", kind: Kind.AUTO, col: 0, lane: "system" },
      { id: "classify", kind: Kind.ACTION, col: 1, lane: "accountant" },
      { id: "statement", kind: Kind.ACTION, col: 2, lane: "accountant" },
      { id: "netoff", kind: Kind.ACTION, col: 3, lane: "accountant" },
      { id: "reduce", kind: Kind.AUTO, col: 3, lane: "system" },
      { id: "paid", kind: Kind.DECISION, col: 4, lane: "system" },
      { id: "debts", kind: Kind.ACTION, col: 4, lane: "accountant" },
      { id: "settled", kind: Kind.AUTO, col: 5, lane: "system" },
    ],
    edges: [
      { from: "get", to: "owe", fromSide: "bottom", toSide: "top" },
      { from: "get", to: "classify" },
      { from: "classify", to: "statement" },
      { from: "statement", to: "netoff" },
      { from: "netoff", to: "reduce", fromSide: "bottom", toSide: "top" },
      { from: "reduce", to: "paid" },
      {
        from: "paid",
        to: "debts",
        fromSide: "top",
        toSide: "bottom",
        label: "no",
      },
      { from: "paid", to: "settled", label: "yes" },
    ],
  },
  steps: {
    get: syncInvoices("out"),
    classify: classifySalesInvoice,
    statement: importStatement,
    netoff: netoffCashflow("bank"),
    debts: viewDebts("customers"),
  },
  intents: { "get-invoices": "get", "match-payment": "netoff" },
};
