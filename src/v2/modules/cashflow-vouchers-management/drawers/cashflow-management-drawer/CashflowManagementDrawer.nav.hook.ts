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
  revealV2Section,
  V2SectionStatus,
  type V2SectionNavItem,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowNetoffDetailQuery } from "../../api/queries/useCashflowNetoffQueries";

export type CashflowDrawerTab = "detail" | "netoff" | "history";
type CashflowDrawerStep = "info" | "partner" | "netoff" | "links";
interface View {
  tab: CashflowDrawerTab;
  step: CashflowDrawerStep;
}

const ICONS: Record<CashflowDrawerStep, LucideIcon> = {
  info: FileText,
  partner: Users,
  netoff: ArrowRightLeft,
  links: Link2,
};

/** Bước nằm ở tab nào. */
const TAB_OF: Record<CashflowDrawerStep, CashflowDrawerTab> = {
  info: "detail",
  partner: "detail",
  netoff: "netoff",
  links: "netoff",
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

/**
 * Tab chính và thanh bước của drawer; đổi dòng thì về tab đầu. Đang sửa dở (`dirty`) mà chuyển
 * tab thì giữ lại ở `pending` để hỏi trước.
 */
export function useCashflowDrawerNav(
  record: CashflowManagementDetail | undefined,
  canReadInvoices: boolean,
  dirty: boolean,
) {
  const { t } = useV2Translation();
  const id = record?.id ?? "";
  const netoff = useCashflowNetoffDetailQuery(id, !!record && canReadInvoices);
  const [state, setState] = React.useState<View & { id: string }>({
    id: "",
    tab: "detail",
    step: "info",
  });
  const view: View =
    state.id === id ? state : { tab: "detail", step: "info" as const };
  const [pending, setPending] = React.useState<(View & { id: string }) | null>(
    null,
  );
  // Đổi tab dựng lại nội dung: cuộn tới mục sau lần render đó.
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [reveal, setReveal] = React.useState<CashflowDrawerStep | null>(null);
  React.useEffect(() => {
    if (!reveal || !bodyRef.current) return;
    revealV2Section(reveal, bodyRef.current);
    setReveal(null);
  }, [reveal]);

  const apply = (next: View, scroll: boolean) => {
    setState({ id, ...next });
    if (scroll) setReveal(next.step);
  };
  const go = (next: View, scroll: boolean) => {
    if (dirty && next.tab !== view.tab) setPending({ id, ...next });
    else apply(next, scroll);
  };

  const onTabChange = (key: string) => {
    const tab = key as CashflowDrawerTab;
    const step: Record<CashflowDrawerTab, CashflowDrawerStep> = {
      detail: "info",
      netoff: canReadInvoices ? "netoff" : "links",
      history: view.step,
    };
    go({ tab, step: step[tab] }, false);
  };
  const onSelect = (key: string) => {
    const step = key as CashflowDrawerStep;
    go({ tab: TAB_OF[step], step }, true);
  };
  const confirmLeave = () => {
    if (pending) apply(pending, true);
    setPending(null);
  };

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

  return {
    tab: view.tab,
    step: view.step,
    items,
    bodyRef,
    onTabChange,
    onSelect,
    /** Mở thẳng một tab, không hỏi (bấm "Chỉnh sửa"). */
    openDetail: () => apply({ tab: "detail", step: "info" }, false),
    leaving: pending?.id === id,
    confirmLeave,
    cancelLeave: () => setPending(null),
  };
}
