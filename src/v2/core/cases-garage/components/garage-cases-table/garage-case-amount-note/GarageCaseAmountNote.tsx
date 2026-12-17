import type { ReactNode } from "react";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatGarageMoney } from "../../../cases";

export interface GarageCaseAmountNoteProps {
  /** Khóa trong `v2.garageCases.columns`; câu chữ chứa `{{amount}}`. */
  noteKey: "supplierExcessNote" | "unassignedCommissionNote";
  noteFallback: string;
  noteAmount?: number | null;
  children: ReactNode;
}

/** Ghi chú số tiền dưới ô trong bảng; số bằng 0 thì chỉ hiện ô. */
export function GarageCaseAmountNote({
  noteKey,
  noteFallback,
  noteAmount,
  children,
}: GarageCaseAmountNoteProps) {
  const { t } = useV2Translation();
  if (!noteAmount) return <>{children}</>;
  const amount = formatGarageMoney(noteAmount);
  return (
    <V2Stack gap="none">
      {children}
      <V2Text
        variant="caption"
        className="text-warn-fg"
        data-testid={`garage-case-note-${noteKey}`}
      >
        {t(`v2.garageCases.columns.${noteKey}`, {
          defaultValue: noteFallback,
          amount,
        }).replace("{{amount}}", amount)}
      </V2Text>
    </V2Stack>
  );
}
