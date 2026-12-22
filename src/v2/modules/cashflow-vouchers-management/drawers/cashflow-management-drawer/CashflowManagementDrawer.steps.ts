import {
  ArrowRightLeft,
  FileText,
  Link2,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { NetoffSource } from "@/v2/core/netoff";
import {
  V2SectionStatus,
  type V2SectionNavItem,
} from "@/v2/shared/components/molecules/v2-section-nav";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import type { CashflowDrawerTab } from "./CashflowManagementDrawer.nav.hook";

type CashflowDrawerStep = "info" | "partner" | "netoff" | "links";

const ICONS: Record<CashflowDrawerStep, LucideIcon> = {
  info: FileText,
  partner: Users,
  netoff: ArrowRightLeft,
  links: Link2,
};

const netoffState = (source?: NetoffSource) => {
  if (!source || source.used <= 0) return { status: V2SectionStatus.EMPTY };
  if (source.remaining <= 0) return { status: V2SectionStatus.COMPLETE };
  return {
    status: V2SectionStatus.PARTIAL,
    progress: source.used / source.amount,
  };
};

const has = (filled: boolean) => ({
  status: filled ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY,
});

export interface CashflowDrawerStepsInput {
  t: (key: string) => string;
  record: CashflowManagementDetail;
  tab: CashflowDrawerTab;
  canReadInvoices: boolean;
  netoffSource?: NetoffSource;
}

/** Các bước của riêng tab đang mở; tab chứng từ và lịch sử không có. */
export function buildCashflowDrawerSteps({
  t,
  record,
  tab,
  canReadInvoices,
  netoffSource,
}: CashflowDrawerStepsInput): V2SectionNavItem[] {
  const linked = record.linkedInvoices.filter(
    (i) => !canReadInvoices || i.kind === "LINK",
  ).length;
  const byTab: Record<
    CashflowDrawerTab,
    [CashflowDrawerStep, { status: V2SectionStatus; progress?: number }][]
  > = {
    detail: [
      ["info", has(true)],
      ["partner", has(!!record.partnerId)],
    ],
    netoff: [
      ["netoff", netoffState(netoffSource)],
      ["links", has(linked > 0)],
    ],
    documents: [],
    history: [],
  };
  const entries = byTab[tab].filter(
    ([key]) => key !== "netoff" || canReadInvoices,
  );
  return entries.map(([key, state]) => ({
    key,
    label: t(`v2.cashflowManagement.drawer.step.${key}`),
    icon: ICONS[key],
    ...state,
  }));
}
