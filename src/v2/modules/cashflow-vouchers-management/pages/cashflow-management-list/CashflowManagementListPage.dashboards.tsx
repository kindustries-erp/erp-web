import { LayoutGrid, Users } from "lucide-react";
import { V2_PERIOD_PARAM, type V2ModuleTab } from "@/v2/shared/components";
import type { CashflowManagementRow } from "../../api/dtos/cashflowManagement.dto";
import {
  CashflowOverviewTab,
  type CashflowOverviewTabProps,
} from "./CashflowOverviewTab";
import { CashflowPartnersTab } from "./CashflowPartnersTab";

type Translate = (key: string) => string;
type DashboardTab = V2ModuleTab<CashflowManagementRow>;

/** Tab Tổng quan, đứng đầu trang. */
export const buildCashflowOverviewTab = (
  t: Translate,
  props: CashflowOverviewTabProps,
): DashboardTab => ({
  key: "overview",
  label: t("v2.cashflowVouchers.overview.tab"),
  icon: LayoutGrid,
  tone: "neutral",
  kind: "dashboard",
  sharedParams: [V2_PERIOD_PARAM],
  content: <CashflowOverviewTab {...props} />,
});

/** Tab Theo đối tượng, sau các bảng sao kê và sổ quỹ. */
export const buildCashflowPartnersTab = (
  t: Translate,
  onOpenVoucher: (id: string) => void,
): DashboardTab => ({
  key: "partners",
  label: t("v2.cashflowVouchers.partnerFlow.tab"),
  icon: Users,
  tone: "neutral",
  kind: "dashboard",
  sharedParams: [V2_PERIOD_PARAM],
  content: <CashflowPartnersTab onOpenVoucher={onOpenVoucher} />,
});
