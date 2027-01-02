import { Landmark } from "lucide-react";
import { ProcessGuideNodeKind as Kind } from "@/v2/core/process-guide";
import type { GuideFlowDef } from "../guide.type";
import {
  classifyCashflow,
  createCashVoucher,
  importStatement,
  netoffCashflow,
} from "./accountingGuide.links.data";

/** Sao kê và sổ quỹ. Lời ở `cash.text.data.ts`. */
export const CASH_GUIDE: GuideFlowDef = {
  id: "cash",
  icon: Landmark,
  diagram: {
    lanes: [{ id: "bank" }, { id: "cash" }],
    phases: ["source", "record", "classify", "netoff"],
    nodes: [
      { id: "isCash", kind: Kind.DECISION, col: 0, lane: "bank" },
      { id: "statement", kind: Kind.ACTION, col: 1, lane: "bank" },
      { id: "voucher", kind: Kind.ACTION, col: 1, lane: "cash" },
      { id: "classify", kind: Kind.ACTION, col: 2, lane: "bank" },
      { id: "netoff", kind: Kind.ACTION, col: 3, lane: "bank" },
    ],
    edges: [
      { from: "isCash", to: "statement", label: "no" },
      { from: "isCash", to: "voucher", fromSide: "bottom", label: "yes" },
      { from: "statement", to: "classify" },
      { from: "voucher", to: "classify", toSide: "bottom" },
      { from: "classify", to: "netoff" },
    ],
  },
  steps: {
    statement: importStatement,
    voucher: createCashVoucher,
    classify: classifyCashflow,
    netoff: netoffCashflow("cash"),
  },
  intents: { "import-statement": "statement" },
};
