import { ArrowDown, ArrowUp } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatDebtInvoiceMoney as money } from "../../garage-case-debt-invoices";
import { RECONCILE_TOLERANCE } from "../garageReconciliation.pool";
import type {
  GarageReconciliationSection,
  GarageReconciliationSectionKind,
} from "../garageReconciliation.type";

const KEY = "v2.garageCaseSettlement.reconcile";

const TONE: Record<
  GarageReconciliationSectionKind,
  { bar: string; text: string; icon: string }
> = {
  RECEIVABLE: {
    bar: "bg-approve-bg",
    text: "text-approve-fg",
    icon: "bg-approve-fg",
  },
  PAYABLE: { bar: "bg-warn-bg", text: "text-warn-fg", icon: "bg-warn-fg" },
  OTHER_RECEIPT: {
    bar: "bg-muted",
    text: "text-muted-fg",
    icon: "bg-muted-fg",
  },
  OTHER_PAYMENT: {
    bar: "bg-muted",
    text: "text-muted-fg",
    icon: "bg-muted-fg",
  },
};

export interface GarageReconciliationSectionHeaderProps {
  section: GarageReconciliationSection;
  /** Tổng phải thu hoặc phải trả của thẻ cùng chiều, để nói rõ khoản khác không nằm trong đó. */
  mainDue: number;
}

/** Đầu thẻ: tiền vào hay tiền ra, ai trả cho ai, tổng và số còn lại. */
export function GarageReconciliationSectionHeader({
  section: { kind, due, settled, remaining },
  mainDue,
}: GarageReconciliationSectionHeaderProps) {
  const { t } = useV2Translation();
  const tone = TONE[kind];
  const isDebt = kind === "RECEIVABLE" || kind === "PAYABLE";
  const isIncoming = kind === "RECEIVABLE" || kind === "OTHER_RECEIPT";
  const Icon = isIncoming ? ArrowDown : ArrowUp;
  const isOpen = remaining > RECONCILE_TOLERANCE;
  const hint =
    isDebt || mainDue
      ? t(`${KEY}.hint.${kind}`, { amount: money(mainDue) })
      : t(`${KEY}.hintAlone.${kind}`);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 py-2.5",
        tone.bar,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn(
            "grid h-8 w-8 shrink-0 place-items-center rounded-full text-surface",
            tone.icon,
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <V2Text as="h4" variant="body" weight="bold" className={tone.text}>
            {t(`${KEY}.section.${kind}`)}
          </V2Text>
          <V2Text variant="caption" color="muted">
            {hint}
          </V2Text>
        </div>
      </div>
      <div className="tabular-nums md:text-right">
        <V2Text variant="body" weight="bold">
          {money(isDebt ? due : settled)}
        </V2Text>
        {isDebt && (
          <div className="flex flex-wrap gap-x-1 md:justify-end">
            <V2Text variant="caption" color="muted">
              {isOpen
                ? `${t(`${KEY}.settled.${kind}`)} ${money(settled)} ·`
                : t(`${KEY}.settledAll.${kind}`)}
            </V2Text>
            {isOpen && (
              <V2Text variant="caption" color="destructive" weight="semibold">
                {t(`${KEY}.remaining`, { amount: money(remaining) })}
              </V2Text>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
