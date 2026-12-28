import {
  FileText,
  Paperclip,
  StickyNote,
  Tags,
  Users,
  type LucideIcon,
} from "lucide-react";
import { CashflowFormSection as Section } from "@/v2/core/cashflow-vouchers";
import {
  V2SectionStatus,
  type V2SectionNavItem,
} from "@/v2/shared/components/molecules/v2-section-nav";
import type {
  CashflowManualFieldError,
  CashflowManualForm,
} from "../cashflow-manual-drawer/CashflowManualDrawer.helper";

const ICONS: Record<Section, LucideIcon> = {
  [Section.INFO]: FileText,
  [Section.OWN]: Tags,
  [Section.ATTACHMENTS]: Paperclip,
  [Section.NOTE]: StickyNote,
  [Section.PARTY]: Users,
};

/** Khóa nhãn dịch của từng nhóm trong `voucherForm.section`. */
const LABELS: Record<Section, string> = {
  [Section.INFO]: "info",
  [Section.OWN]: "own",
  [Section.ATTACHMENTS]: "attachments",
  [Section.NOTE]: "note",
  [Section.PARTY]: "party",
};

const ORDER: readonly Section[] = [
  Section.INFO,
  Section.OWN,
  Section.ATTACHMENTS,
  Section.NOTE,
  Section.PARTY,
];

export const cashflowErrorSection = (error: CashflowManualFieldError) =>
  error === "correspondentAccount" ? Section.PARTY : Section.INFO;

const has = (filled: boolean) => ({
  status: filled ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY,
});

/** Mục lục của form sao kê, sổ quỹ: nhóm nào đã có, còn thiếu hay đang lỗi. */
export function buildCashflowFormNav(input: {
  t: (key: string) => string;
  form: CashflowManualForm;
  errorField?: CashflowManualFieldError | null;
  attachmentCount: number;
}): V2SectionNavItem[] {
  const { form, errorField } = input;
  const required = [form.amount, form.transactedAt, form.accountId];
  const filled = required.filter(Boolean).length;
  const states: Record<
    Section,
    { status: V2SectionStatus; progress?: number }
  > = {
    [Section.INFO]:
      filled === required.length
        ? has(true)
        : {
            status: V2SectionStatus.PARTIAL,
            progress: filled / required.length,
          },
    [Section.OWN]: has(!!form.branchIds.length || !!form.invoiceStatus),
    [Section.ATTACHMENTS]: has(input.attachmentCount > 0),
    [Section.NOTE]: has(!!form.note.trim()),
    [Section.PARTY]: has(!!form.partner || !!form.correspondentName.trim()),
  };
  if (errorField)
    states[cashflowErrorSection(errorField)] = {
      status: V2SectionStatus.ERROR,
    };
  return ORDER.map((key) => ({
    key,
    label: input.t(`v2.cashflowManagement.voucherForm.section.${LABELS[key]}`),
    icon: ICONS[key],
    ...states[key],
  }));
}
