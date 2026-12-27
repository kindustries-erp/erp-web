import { FileText, Landmark, Paperclip, QrCode, Wrench } from "lucide-react";
import type { V2SectionNavItem } from "@/v2/shared/components/molecules/v2-section-nav";
import { V2SectionStatus } from "@/v2/shared/components/molecules/v2-section-nav";
import type { GarageCashflowDrawerController } from "./GarageCashflowDrawer.hook";

/** Mục lục của phiếu đã lưu (tab Chi tiết): chỉ "đã có" hoặc "chưa có" theo dữ liệu phiếu. */
export function garageCashflowViewNavItems(
  ctl: GarageCashflowDrawerController,
): V2SectionNavItem[] {
  const { record, t } = ctl;
  if (!record) return [];
  const label = (key: string) => t(`v2.garageCaseVouchers.form.section.${key}`);
  const short = (key: string) =>
    t(`v2.garageCaseVouchers.form.sectionShort.${key}`);
  const splits = record.caseSplits ?? [];
  // Xem phiếu đã lưu: chỉ "đã có" hoặc "chưa có" (phiếu không có QR hoặc tệp).
  const done = (has: boolean) =>
    has ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY;
  const nav = [
    {
      key: "info",
      label: label("info"),
      shortLabel: short("info"),
      icon: FileText,
      status: done(true),
    },
    ...(splits.length
      ? [
          {
            key: "splits",
            label: t("v2.garageCaseVouchers.split.title"),
            shortLabel: short("splits"),
            icon: Wrench,
            status: done(true),
          },
        ]
      : []),
    {
      key: "statement",
      label: t("v2.garageCashflow.statementLink.title"),
      shortLabel: t("v2.garageCashflow.statementLink.short"),
      icon: Landmark,
      status: done(!!record.cashflowManagementId),
    },
    {
      key: "attachments",
      label: label("attachments"),
      shortLabel: short("attachments"),
      icon: Paperclip,
      status: done(ctl.nav.attachmentCount > 0),
    },
    {
      key: "transfer",
      label: label("transfer"),
      shortLabel: short("transfer"),
      icon: QrCode,
      status: done(!!(record.qrAccountNumber || record.qrCompanyAccountId)),
    },
  ];
  return nav;
}
