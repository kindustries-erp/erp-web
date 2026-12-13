import * as React from "react";
import { Calculator, Coins, FileText, Wrench } from "lucide-react";
import {
  findV2ScrollParent,
  V2SectionStatus,
  type V2SectionNavItem,
} from "@/v2/shared/components/molecules/v2-section-nav";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDrawerEntryProgress } from "./GarageCaseDrawer.type";

/**
 * Tạo danh sách bước tiến độ (`V2SectionNav`) cho chế độ Nhập liệu của `GarageCaseDrawer`,
 * theo đúng chuẩn của drawer Thu Chi Garage V2.
 */
export function useGarageCaseSectionNav(
  progress?: GarageCaseDrawerEntryProgress,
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
    const headerStatus = progress.headerError
      ? V2SectionStatus.ERROR
      : progress.headerDone
        ? V2SectionStatus.COMPLETE
        : V2SectionStatus.PARTIAL;
    const quoteStatus = progress.quoteError
      ? V2SectionStatus.ERROR
      : progress.quoteDone
        ? V2SectionStatus.COMPLETE
        : V2SectionStatus.EMPTY;
    const linesStatus = progress.linesError
      ? V2SectionStatus.ERROR
      : progress.linesCount > 0
        ? V2SectionStatus.COMPLETE
        : V2SectionStatus.EMPTY;

    return [
      {
        key: "header",
        label: t("v2.garageCaseEntry.headerTitle", "Thông tin phiếu"),
        shortLabel: t("v2.garageCaseEntry.headerTitle", "Thông tin phiếu"),
        icon: FileText,
        status: headerStatus,
        progress: headerStatus === V2SectionStatus.COMPLETE ? 1 : 0.5,
      },
      {
        key: "quote",
        label: t("v2.garageCaseEntry.quoteTitle", "Thông tin báo giá"),
        shortLabel: t("v2.garageCaseEntry.quoteTitle", "Báo giá"),
        icon: Calculator,
        status: quoteStatus,
        progress: quoteStatus === V2SectionStatus.COMPLETE ? 1 : 0,
      },
      {
        key: "lines",
        label: t("v2.garageCaseEntry.linesTitle", "Hạng mục"),
        shortLabel: t("v2.garageCaseEntry.linesTitle", "Hạng mục"),
        icon: Wrench,
        status: linesStatus,
        progress: progress.linesCount > 0 ? 1 : 0,
      },
      {
        key: "summary",
        label: t(
          "v2.garageCaseEntry.summaryTitle",
          "Tổng kết & cơ cấu chi phí",
        ),
        shortLabel: t("v2.garageCaseEntry.summaryShort", "Tổng kết"),
        icon: Coins,
        status:
          progress.linesCount > 0
            ? V2SectionStatus.COMPLETE
            : V2SectionStatus.EMPTY,
        progress: progress.linesCount > 0 ? 1 : 0,
      },
    ];
  }, [progress, t]);

  return { anchorRef, scrollRootRef, items };
}
