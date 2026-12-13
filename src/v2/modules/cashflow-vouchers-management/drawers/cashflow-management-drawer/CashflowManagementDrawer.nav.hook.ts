import * as React from "react";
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
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowNetoffDetailQuery } from "../../api/queries/useCashflowNetoffQueries";

export type CashflowDrawerTab = "netoff" | "links" | "history";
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

/** Tab chính và thanh bước của drawer; đổi dòng thì về bước đầu. */
export function useCashflowDrawerNav(
  record: CashflowManagementDetail | undefined,
  canReadInvoices: boolean,
) {
  const { t } = useV2Translation();
  const id = record?.id ?? "";
  const netoff = useCashflowNetoffDetailQuery(id, !!record && canReadInvoices);
  const [state, setState] = React.useState<{
    id: string;
    step: CashflowDrawerStep;
    tab: CashflowDrawerTab;
  }>({ id: "", step: "info", tab: "netoff" });
  const current =
    state.id === id ? state : { id, step: "info" as const, tab: "netoff" };
  // Không xem được hóa đơn thì chỉ còn tab liên kết.
  const tab = canReadInvoices ? (current.tab as CashflowDrawerTab) : "links";

  const onTabChange = (key: string) =>
    setState({
      id,
      tab: key as CashflowDrawerTab,
      step: key === "links" ? "links" : "netoff",
    });
  const onSelect = (key: string) =>
    setState({
      id,
      step: key as CashflowDrawerStep,
      tab: key === "netoff" || key === "links" ? key : tab,
    });

  const linked =
    record?.linkedInvoices.filter((i) => !canReadInvoices || i.kind === "LINK")
      .length ?? 0;
  const states = {
    info: has(true),
    partner: has(!!record?.partnerId),
    netoff: netoffState(netoff.data?.source),
    links: has(linked > 0),
  };
  const keys = (Object.keys(states) as CashflowDrawerStep[]).filter(
    (key) => key !== "netoff" || canReadInvoices,
  );
  const items: V2SectionNavItem[] = keys.map((key) => ({
    key,
    label: t(`v2.cashflowManagement.drawer.step.${key}`),
    icon: ICONS[key],
    ...states[key],
  }));

  return { tab, step: current.step, items, onTabChange, onSelect };
}
