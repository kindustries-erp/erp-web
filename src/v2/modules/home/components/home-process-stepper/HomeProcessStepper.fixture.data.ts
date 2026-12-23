import { BookOpenCheck, FileText } from "lucide-react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import type { HomeProcessStepView } from "./HomeProcessStepper";

const card = (id: string, label: string, icon = FileText) => ({
  id,
  laneId: "sec-accounting",
  column: "process" as const,
  stageLabel: "",
  label,
  target: { id, labelKey: "", fallback: label, href: `/${id}`, icon },
});

export const PROCESS_STEPS_FIXTURE: HomeProcessStepView[] = [
  {
    id: "documents",
    title: "Chứng từ",
    desc: "Đưa hóa đơn và sao kê vào phần mềm.",
    status: "available",
    cards: [card("erp-invoices", "Hóa đơn")],
  },
  {
    id: "posting",
    title: "Hạch toán",
    desc: "Dựng bút toán rồi duyệt.",
    status: "available",
    cards: [
      card(
        "journal-entries-finance:pending",
        "Nhật ký chung (v2)",
        BookOpenCheck,
      ),
      card("opex", "Chi phí vận hành"),
    ],
  },
  {
    id: "closing",
    title: "Khóa kỳ",
    desc: "Kết chuyển và khóa sổ.",
    status: "missing",
    cards: [],
  },
];

export const PROCESS_ACTIONS_FIXTURE: WorkflowCardActions = {
  "erp-invoices": { href: "/erp-invoices" },
  "journal-entries-finance:pending": {
    href: "/journal-entries-finance?tab=pending",
  },
  opex: { locked: true, lockedReason: "Bạn chưa có quyền mở trang này" },
};
