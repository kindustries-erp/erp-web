import type * as React from "react";
import {
  formatIsoDateForDisplay,
  V2Button,
  V2DrawerRowList,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { GarageCaseStatusBadge } from "../garage-case-status-badge";
import type { GarageCaseAnswerCase } from "./garageCaseQuestion.type";

export interface GarageCaseAnswerCardProps {
  item: GarageCaseAnswerCase;
  onOpenCase: (caseId: string) => void;
}

/** Thẻ một phiếu dịch vụ: trạng thái, xe, khách, các mốc ngày và số tiền. */
export const GarageCaseAnswerCard: React.FC<GarageCaseAnswerCardProps> = ({
  item,
  onOpenCase,
}) => {
  const { t } = useV2Translation();
  const money = (value: number | null) =>
    value === null ? null : formatAmount(value);
  // Chỉ một bên trả thì số đó bằng tổng phiếu, không cần ghi lại.
  const split = Boolean(item.customerAmount && item.insurerAmount);
  const estimated = item.outstandingAmount === null;
  const remaining = estimated
    ? item.status === "CANCELLED" || item.totalAmount === null
      ? null
      : Math.max(item.totalAmount - item.paidAmount, 0)
    : item.outstandingAmount;
  const facts: [string, string | null][] = [
    [
      "vehicle",
      [item.licensePlate, item.vehicleName].filter(Boolean).join(" · "),
    ],
    ["customer", item.customerName],
    ["insurer", item.insurerName],
    ["received", formatIsoDateForDisplay(item.receivedAt)],
    [
      "completed",
      item.status === "CANCELLED"
        ? null
        : formatIsoDateForDisplay(item.completedAt) ||
          t("v2.garageCases.question.notCompleted"),
    ],
    ["total", money(item.totalAmount)],
    ["customerAmount", split ? money(item.customerAmount) : null],
    ["insurerAmount", split ? money(item.insurerAmount) : null],
    ["paid", money(item.paidAmount)],
    [estimated ? "estimated" : "outstanding", money(remaining)],
  ];

  return (
    <div
      className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3"
      data-testid="garage-case-question-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <V2Text as="span" className="font-semibold break-all">
          {item.caseCode}
        </V2Text>
        <GarageCaseStatusBadge status={item.statusName} compact />
      </div>
      <V2DrawerRowList
        rows={facts.map(([key, value]) => ({
          key,
          label: t(`v2.garageCases.question.${key}`),
          value,
          hidden: !value,
        }))}
      />
      <V2Button
        variant="outline"
        fullWidth
        className="min-h-11"
        onClick={() => onOpenCase(item.caseId)}
      >
        {t("v2.garageCases.question.open")}
      </V2Button>
    </div>
  );
};
GarageCaseAnswerCard.displayName = "GarageCaseAnswerCard";
