import { useMemo } from "react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { resolveErpHomeCards } from "../data/resolveErpHomeCards";
import type { ErpHomePageProps } from "../pages/ErpHomePage.type";

/** Thẻ trang chủ theo người xem, kèm hành động bấm (mở trang hoặc khóa) cho sơ đồ và danh sách. */
export function useErpHomeCards({
  sections,
  isAdmin,
  isImpersonating,
  onNavigate,
}: ErpHomePageProps) {
  const { t } = useV2Translation();
  const can = useV2PermissionChecker();

  const cards = useMemo(
    () => resolveErpHomeCards(sections, { isAdmin, isImpersonating, can }),
    [sections, isAdmin, isImpersonating, can],
  );

  const actions = useMemo<WorkflowCardActions>(
    () =>
      Object.fromEntries(
        cards.map(({ id, target, lock }) => [
          id,
          {
            icon: target.icon,
            ...(lock
              ? { locked: true, lockedReason: t(`v2.erpHome.locked.${lock}`) }
              : {
                  href: target.href,
                  onActivate: () => onNavigate(target.id),
                  openLabel: t("v2.erpHome.openLabel", {
                    title: t(target.labelKey, target.fallback),
                  }),
                }),
          },
        ]),
      ),
    [cards, onNavigate, t],
  );

  return { cards, actions };
}
