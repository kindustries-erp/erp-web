import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { V2Badge } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";

export interface InvoiceDirectionBadgeProps {
  direction: "IN" | "OUT";
}

/** Nhãn hóa đơn đầu vào (nền vàng, mũi tên vào) và đầu ra (viền xanh lá, mũi tên ra), cùng màu và mũi tên với tab trang Hóa đơn */
export function InvoiceDirectionBadge({
  direction,
}: InvoiceDirectionBadgeProps) {
  const { t } = useV2Translation();
  const incoming = direction === "IN";
  const Arrow = incoming ? ArrowDownLeft : ArrowUpRight;
  return (
    <V2Badge
      variant={incoming ? "warning" : "success"}
      size="sm"
      className={
        incoming
          ? "gap-1 whitespace-nowrap"
          : "gap-1 whitespace-nowrap border-current bg-transparent"
      }
    >
      <Arrow className="h-3.5 w-3.5 shrink-0" aria-hidden />
      {incoming
        ? t("v2.invoices.direction.IN", "Đầu vào")
        : t("v2.invoices.direction.OUT", "Đầu ra")}
    </V2Badge>
  );
}
