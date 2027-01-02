import { BookOpenCheck } from "lucide-react";
import { ProcessGuideNodeKind as Kind } from "@/v2/core/process-guide";
import type { GuideFlowDef } from "../guide.type";
import {
  approveJournal,
  checkJournal,
  createJournal,
  fixJournal,
  viewStatements,
} from "./accountingGuide.links.data";

/** Hạch toán và báo cáo. Lời ở `posting.text.data.ts`. */
export const POSTING_GUIDE: GuideFlowDef = {
  id: "posting",
  icon: BookOpenCheck,
  diagram: {
    lanes: [
      { id: "system", auto: true },
      { id: "accountant" },
      { id: "approver" },
    ],
    phases: ["create", "build", "check", "decide", "approve", "report"],
    nodes: [
      { id: "create", kind: Kind.ACTION, col: 0, lane: "accountant" },
      { id: "build", kind: Kind.AUTO, col: 1, lane: "system" },
      { id: "check", kind: Kind.ACTION, col: 2, lane: "approver" },
      { id: "correct", kind: Kind.DECISION, col: 3, lane: "approver" },
      { id: "fix", kind: Kind.ACTION, col: 3, lane: "accountant" },
      { id: "approve", kind: Kind.ACTION, col: 4, lane: "approver" },
      { id: "posted", kind: Kind.AUTO, col: 4, lane: "system" },
      { id: "report", kind: Kind.ACTION, col: 5, lane: "accountant" },
    ],
    edges: [
      { from: "create", to: "build", fromSide: "top" },
      { from: "build", to: "check", toSide: "top" },
      { from: "check", to: "correct" },
      {
        from: "correct",
        to: "fix",
        fromSide: "top",
        toSide: "bottom",
        label: "no",
      },
      { from: "correct", to: "approve", label: "yes" },
      { from: "approve", to: "posted", fromSide: "top", toSide: "bottom" },
      { from: "posted", to: "report", toSide: "top" },
    ],
  },
  steps: {
    create: createJournal,
    check: checkJournal,
    fix: fixJournal,
    approve: approveJournal,
    report: viewStatements,
  },
  intents: {
    "post-journal": "create",
    "approve-pending": "approve",
    "fix-journal": "fix",
    "view-reports": "report",
  },
};
