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
      status: done(true),
    },
    ...(splits.length
      ? [
          {
            key: "splits",
            label: t("v2.garageCaseVouchers.split.title"),
            shortLabel: short("splits"),
            status: done(true),
          },
        ]
      : []),
    {
      key: "transfer",
      label: label("transfer"),
      shortLabel: short("transfer"),
      status: done(!!(record.qrAccountNumber || record.qrCompanyAccountId)),
    },
    {
      key: "attachments",
      label: label("attachments"),
      shortLabel: short("attachments"),
      status: done(ctl.nav.attachmentCount > 0),
    },
  ];
  return nav;
}
