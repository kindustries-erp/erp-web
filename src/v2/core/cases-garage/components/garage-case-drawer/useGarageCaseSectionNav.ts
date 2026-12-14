import * as React from "react";
import {
  Calculator,
  Car,
  Coins,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import {
  findV2ScrollParent,
  V2SectionStatus,
  type V2SectionNavItem,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDrawerEntryProgress } from "./GarageCaseDrawer.type";

/**
 * Tạo danh sách bước tiến độ (`V2SectionNav`) cho `GarageCaseDrawer`, theo đúng chuẩn Thu Chi Garage V2:
 * chế độ xem chỉ hiện đã có / chưa có (COMPLETE / EMPTY); chế độ sửa mới validate (PARTIAL / ERROR + progress).
 */
export function useGarageCaseSectionNav(
  progress?: GarageCaseDrawerEntryProgress,
  editing = false,
) {
  const { t } = useV2Translation();
  const anchorRef = React.useRef<HTMLDivElement>(null);

  const scrollRootRef = React.useMemo(
    () => ({
      get current() {
        return findV2ScrollParent(anchorRef.current);
      },
    }),
    [],
  );

  const items: V2SectionNavItem[] = React.useMemo(() => {
    if (!progress) return [];
    const done = (has: boolean) =>
      has ? V2SectionStatus.COMPLETE : V2SectionStatus.EMPTY;
    const headerStatus = editing
      ? progress.headerError
        ? V2SectionStatus.ERROR
        : progress.headerDone
          ? V2SectionStatus.COMPLETE
          : V2SectionStatus.PARTIAL
      : done(progress.headerDone);
    const quoteStatus = editing
      ? progress.quoteError
        ? V2SectionStatus.ERROR
        : done(progress.quoteDone)
      : done(progress.quoteDone);
    const linesStatus = editing
      ? progress.linesError
        ? V2SectionStatus.ERROR
        : done(progress.linesCount > 0)
      : done(progress.linesCount > 0);
    const summaryStatus = done(progress.linesCount > 0);

    return [
      {
        key: "customer",
        label: t("v2.garageCaseEntry.customerTitle", "Thông tin khách hàng"),
        shortLabel: t("v2.garageCaseEntry.customerShort", "Khách hàng"),
        icon: Users,
        status: headerStatus,
        progress: editing
          ? headerStatus === V2SectionStatus.COMPLETE
            ? 1
            : 0.5
          : undefined,
      },
      {
        key: "header",
        label: t("v2.garageCaseEntry.headerTitle", "Thông tin xe"),
        shortLabel: t("v2.garageCaseEntry.headerTitle", "Thông tin xe"),
        icon: Car,
        status: headerStatus,
        progress: editing
          ? headerStatus === V2SectionStatus.COMPLETE
            ? 1
            : 0.5
          : undefined,
      },
      {
        key: "lines",
        label: t("v2.garageCaseEntry.linesTitle", "Hạng mục"),
        shortLabel: t("v2.garageCaseEntry.linesTitle", "Hạng mục"),
        icon: Wrench,
        status: linesStatus,
        progress: editing ? (progress.linesCount > 0 ? 1 : 0) : undefined,
      },
      {
        key: "insurance",
        label: t("v2.garageCaseEntry.insuranceTitle", "Bảo hiểm & Giảm trừ"),
        shortLabel: t("v2.garageCaseEntry.insuranceShort", "Bảo hiểm"),
        icon: ShieldCheck,
        status: quoteStatus,
        progress: editing
          ? quoteStatus === V2SectionStatus.COMPLETE
            ? 1
            : 0
          : undefined,
      },
      {
        key: "quote",
        label: t("v2.garageCaseEntry.quoteTitle", "Thông tin báo giá"),
        shortLabel: t("v2.garageCaseEntry.quoteTitle", "Báo giá"),
        icon: Calculator,
        status: quoteStatus,
        progress: editing
          ? quoteStatus === V2SectionStatus.COMPLETE
            ? 1
            : 0
          : undefined,
      },
      {
        key: "summary",
        label: t(
          "v2.garageCaseEntry.summaryTitle",
          "Tổng kết & cơ cấu chi phí",
        ),
        shortLabel: t("v2.garageCaseEntry.summaryShort", "Tổng kết"),
        icon: Coins,
        status: summaryStatus,
        progress: editing ? (progress.linesCount > 0 ? 1 : 0) : undefined,
      },
    ];
  }, [progress, editing, t]);

  return { anchorRef, scrollRootRef, items };
}
