import { useMemo, useState } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ErpHomeResolvedCard } from "../erpHome.type";
import { buildErpHomeGuides } from "../guide/buildErpHomeGuide";
import type { ErpHomePageProps } from "../pages/ErpHomePage.type";

/** Hướng dẫn của mọi thẻ và thẻ đang mở trong drawer. */
export function useErpHomeGuide(
  { sections, isAdmin }: Pick<ErpHomePageProps, "sections" | "isAdmin">,
  cards: ErpHomeResolvedCard[],
) {
  const { t, locale } = useV2Translation();
  const [cardId, setCardId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [isMinimized, setMinimized] = useState(false);

  const guides = useMemo(
    () => buildErpHomeGuides({ sections, cards, locale, isAdmin, t }),
    [sections, cards, locale, isAdmin, t],
  );

  const openGuide = async (id: string) => {
    // Drawer nằm ngoài khung sơ đồ nên không hiện được khi khung đang toàn màn hình.
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
    }
    setCardId(id);
    setMinimized(false);
    setOpen(true);
  };

  return {
    guides,
    open,
    isMinimized,
    setMinimized,
    cardId,
    /** Giữ thẻ cuối khi đóng để nội dung không biến mất giữa hiệu ứng. */
    guide: guides.find((guide) => guide.id === cardId) ?? null,
    openGuide,
    closeGuide: () => setOpen(false),
  };
}
