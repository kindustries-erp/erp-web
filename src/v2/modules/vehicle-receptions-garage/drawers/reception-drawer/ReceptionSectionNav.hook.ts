import * as React from "react";
import { Camera, ClipboardCheck, FileText } from "lucide-react";
import { checklistStats } from "@/v2/core/vehicle-receptions";
import {
  findV2ScrollParent,
  V2SectionStatus,
  type V2SectionNavItem,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { isV2PhoneComplete } from "@/v2/shared/utils/v2Phone";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";

/** Key của từng phần trên trang phiếu, khớp `data-section-key` trong `ReceptionOnePage`. */
export enum ReceptionSectionKey {
  INFO = "reception-info",
  CHECKS = "reception-checks",
  PHOTOS = "reception-photos",
}

/** Trạng thái phần thông tin: đang nhập thì tính theo 3 ô bắt buộc, chế độ xem luôn đủ. */
function infoItemState(ctl: ReceptionDrawerController) {
  if (!ctl.formMode) return { status: V2SectionStatus.COMPLETE };
  const { form } = ctl;
  const filled = [
    isV2PhoneComplete(form.customerPhone),
    !!form.customerName.trim(),
    !!form.licensePlate.trim(),
  ].filter(Boolean).length;
  if (filled === 3) return { status: V2SectionStatus.COMPLETE, progress: 1 };
  return {
    status: ctl.attempted ? V2SectionStatus.ERROR : V2SectionStatus.PARTIAL,
    progress: filled / 3,
  };
}

/** Thanh tiến độ phiếu tiếp nhận (`V2SectionNav`): Thông tin → Kiểm tra lúc nhận → Ảnh xe. */
export function useReceptionSectionNav(
  ctl: ReceptionDrawerController,
  checks: ReceptionChecksController,
  photos: ReceptionPhotosController,
) {
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const scrollRootRef = React.useMemo(
    () => ({
      get current() {
        return findV2ScrollParent(anchorRef.current);
      },
    }),
    [],
  );
  const d = (key: string, o?: Record<string, unknown>) =>
    ctl.t(`v2.receptionsGarage.drawer.${key}`, o);
  const stats = checklistStats(checks.sections, checks.draft);
  const photoCount = photos.photos.length;
  const checksStatus =
    stats.total > 0 && stats.done === stats.total
      ? V2SectionStatus.COMPLETE
      : stats.done > 0
        ? V2SectionStatus.PARTIAL
        : V2SectionStatus.EMPTY;

  const items: V2SectionNavItem[] = [
    {
      key: ReceptionSectionKey.INFO,
      label: d("sectionVehicleCustomer"),
      shortLabel: d("navInfo"),
      icon: FileText,
      ...infoItemState(ctl),
    },
    {
      key: ReceptionSectionKey.CHECKS,
      label: d("navChecks", { done: stats.done, total: stats.total }),
      shortLabel: d("navChecks", { done: stats.done, total: stats.total }),
      icon: ClipboardCheck,
      status: checksStatus,
      progress: stats.total ? stats.done / stats.total : 0,
      hint: stats.problems
        ? d("navProblems", { count: stats.problems })
        : undefined,
    },
    {
      key: ReceptionSectionKey.PHOTOS,
      label: d("navPhotos", { count: photoCount }),
      shortLabel: d("navPhotos", { count: photoCount }),
      icon: Camera,
      status: photoCount ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY,
    },
  ];

  return { anchorRef, scrollRootRef, items, ariaLabel: d("navAria") };
}

export type ReceptionSectionNavState = ReturnType<
  typeof useReceptionSectionNav
>;
