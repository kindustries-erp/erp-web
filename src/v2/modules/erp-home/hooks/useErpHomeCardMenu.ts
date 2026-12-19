import { useState } from "react";
import { ArrowUpRight, BookOpen, ExternalLink } from "lucide-react";
import type {
  WorkflowCardActions,
  WorkflowCardMenuEvent,
} from "@/v2/core/workflow";
import type { V2ContextMenuGroup } from "@/v2/shared/components/molecules/v2-context-menu";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Menu chuột phải của thẻ: xem hướng dẫn, mở trang, mở trong tab mới. */
export function useErpHomeCardMenu(
  actions: WorkflowCardActions,
  openGuide: (cardId: string) => void,
) {
  const { t } = useV2Translation();
  const [menu, setMenu] = useState<WorkflowCardMenuEvent | null>(null);
  const action = menu ? actions[menu.cardId] : undefined;
  const locked = {
    disabled: !action || action.locked,
    disabledReason: action?.lockedReason,
  };

  const groups: V2ContextMenuGroup[] = [
    {
      id: "guide",
      items: [
        {
          id: "view-guide",
          label: t("v2.erpHome.guide.view"),
          icon: BookOpen,
          onClick: () => menu && openGuide(menu.cardId),
        },
      ],
    },
    {
      id: "open",
      items: [
        {
          id: "open-page",
          label: t("v2.erpHome.guide.openPage"),
          icon: ArrowUpRight,
          ...locked,
          onClick: () => action?.onActivate?.(),
        },
        {
          id: "open-new-tab",
          label: t("v2.erpHome.guide.openNewTab"),
          icon: ExternalLink,
          ...locked,
          onClick: () =>
            window.open(action?.href, "_blank", "noopener,noreferrer"),
        },
      ],
    },
  ];

  return { menu, groups, openMenu: setMenu, closeMenu: () => setMenu(null) };
}
