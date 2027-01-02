import { ShoppingCart } from "lucide-react";
import { ProcessGuideNodeKind as Kind } from "@/v2/core/process-guide";
import type { GuideFlowDef } from "../guide.type";
import {
  classifyPurchaseInvoice,
  netoffCashflow,
  syncInvoices,
  viewDebts,
} from "./accountingGuide.links.data";

/** Mua vào và chi tiền. Lời ở `purchase.text.data.ts`. */
export const PURCHASE_GUIDE: GuideFlowDef = {
  id: "purchase",
  icon: ShoppingCart,
  diagram: {
    lanes: [
      { id: "supplier" },
      { id: "accountant" },
      { id: "system", auto: true },
    ],
    phases: ["check", "document", "classify", "netoff", "debt"],
    nodes: [
      { id: "issued", kind: Kind.DECISION, col: 0, lane: "accountant" },
      { id: "ask", kind: Kind.AUTO, col: 0, lane: "supplier" },
      { id: "get", kind: Kind.ACTION, col: 1, lane: "accountant" },
      { id: "owe", kind: Kind.AUTO, col: 1, lane: "system" },
      { id: "classify", kind: Kind.ACTION, col: 2, lane: "accountant" },
      { id: "netoff", kind: Kind.ACTION, col: 3, lane: "accountant" },
      { id: "reduce", kind: Kind.AUTO, col: 3, lane: "system" },
      { id: "debts", kind: Kind.ACTION, col: 4, lane: "accountant" },
    ],
    edges: [
      {
        from: "issued",
        to: "ask",
        fromSide: "top",
        toSide: "bottom",
        label: "no",
      },
      { from: "issued", to: "get", label: "yes" },
      { from: "ask", to: "get", toSide: "top" },
      { from: "get", to: "owe", fromSide: "bottom", toSide: "top" },
      { from: "get", to: "classify" },
      { from: "classify", to: "netoff" },
      { from: "netoff", to: "reduce", fromSide: "bottom", toSide: "top" },
      { from: "reduce", to: "debts", toSide: "bottom" },
    ],
  },
  steps: {
    get: syncInvoices("in"),
    classify: classifyPurchaseInvoice,
    netoff: netoffCashflow("bank"),
    debts: viewDebts("suppliers"),
  },
  intents: {},
};
