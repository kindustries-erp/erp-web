import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { V2RadioCardGroup } from "@/v2/shared/components/molecules/v2-radio-card-group";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { OpexRecurrenceScope } from "../../../domain/types/operatingExpense.types";

export interface OpexRecurringConfirmModalProps {
  open: boolean;
  /** Số kỳ sau kỳ hiện tại sẽ cập nhật hoặc tạo khi chọn "kỳ này và các kỳ sau" */
  futureCount: number;
  isLoading?: boolean;
  onConfirm: (scope: OpexRecurrenceScope) => void | Promise<void>;
  onCancel: () => void;
}

/** Hỏi phạm vi áp dụng khi lưu một dòng lặp tháng (giống V1: chỉ kỳ này / kỳ này và các kỳ sau). */
export const OpexRecurringConfirmModal: React.FC<
  OpexRecurringConfirmModalProps
> = ({ open, futureCount, isLoading, onConfirm, onCancel }) => {
  const { t } = useV2Translation();
  const k = "v2.operatingExpenses.recurrence";
  const [scope, setScope] = React.useState(OpexRecurrenceScope.THIS);

  React.useEffect(() => {
    if (open) setScope(OpexRecurrenceScope.THIS);
  }, [open]);

  const options = [
    { value: OpexRecurrenceScope.THIS, label: t(`${k}.scopeThis`) },
    {
      value: OpexRecurrenceScope.THIS_AND_FUTURE,
      label: t(`${k}.scopeThisAndFuture`),
      description: t(`${k}.scopeFutureCount`, { count: futureCount }),
    },
  ];

  return (
    <V2Modal
      open={open}
      onOpenChange={(o) => !o && onCancel()}
      size="sm"
      className="z-[700]"
      overlayClassName="z-[699]"
      title={t(`${k}.scopeTitle`)}
      footer={
        <>
          <V2Button variant="outline" onClick={onCancel} disabled={isLoading}>
            {t("v2.operatingExpenses.actions.cancel")}
          </V2Button>
          <V2Button
            variant="primary"
            data-testid="opex-recurring-confirm"
            onClick={() => onConfirm(scope)}
            disabled={isLoading}
          >
            {t("v2.operatingExpenses.actions.apply")}
          </V2Button>
        </>
      }
    >
      <V2RadioCardGroup
        name="opex-recurrence-scope"
        ariaLabel={t(`${k}.scopeTitle`)}
        options={options}
        value={scope}
        onValueChange={setScope}
      />
    </V2Modal>
  );
};
